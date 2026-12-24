import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_MIME_PREFIXES = ["image/", "video/", "audio/"];
const ALLOWED_EXACT_MIMES = new Set([
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
]);

const uuidSchema = z.string().uuid();

function sanitizeFileName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_{2,}/g, "_");
  return cleaned.slice(-80) || "upload.bin";
}

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Upload service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  const limit = checkRateLimit(`upload:${user.id}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many file uploads. Please wait a moment." }, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart file form upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const applicationId = String(formData.get("applicationId") || "");

  if (!uuidSchema.safeParse(applicationId).success) {
    return NextResponse.json({ error: "Invalid task application identifier." }, { status: 400 });
  }

  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ error: "Select a valid file to upload." }, { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File size must be under 25 MB." },
      { status: 413 }
    );
  }

  const mime = (file.type || "").toLowerCase();
  const mimeAllowed =
    ALLOWED_EXACT_MIMES.has(mime) || ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));

  if (!mimeAllowed) {
    return NextResponse.json(
      { error: "Unsupported file format. Upload a photo, video, audio clip, PDF, or ZIP archive." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase();
  const storageClient = admin ?? supabase;

  // Verify contributor owns the application before accepting storage object
  const { data: app, error: appErr } = await (admin ?? supabase)
    .from("task_applications")
    .select("id, user_id, status")
    .eq("id", applicationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (appErr) {
    return NextResponse.json(
      {
        error:
          appErr.code === "42501"
            ? "Database permission denied on task_applications table. Run supabase/migrations/003_permissions_and_rls_fix.sql in Supabase SQL Editor."
            : "Could not verify task engagement.",
      },
      { status: appErr.code === "42501" ? 403 : 500 }
    );
  }

  if (!app) {
    return NextResponse.json({ error: "Task engagement not found." }, { status: 404 });
  }

  if (["submitted", "under_review", "approved"].includes(app.status)) {
    return NextResponse.json(
      { error: "Submission is already locked for review." },
      { status: 409 }
    );
  }

  // Ensure bucket exists when admin key is available
  if (admin) {
    await admin.storage
      .createBucket("submissions", { public: false, fileSizeLimit: MAX_FILE_BYTES })
      .catch(() => null);
  }

  const safeName = sanitizeFileName(file.name);
  const objectPath = `${user.id}/${applicationId}/${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await storageClient.storage
    .from("submissions")
    .upload(objectPath, buffer, {
      contentType: mime || "application/octet-stream",
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json(
      { error: "Storage upload failed. Confirm the submissions bucket exists in Supabase Storage." },
      { status: 500 }
    );
  }

  const { data: signedData } = await storageClient.storage
    .from("submissions")
    .createSignedUrl(objectPath, 60 * 60 * 24 * 30)
    .catch(() => ({ data: null }));

  return NextResponse.json({
    ok: true,
    path: objectPath,
    fileName: file.name,
    url: signedData?.signedUrl || `storage://submissions/${objectPath}`,
  });
}
