import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/tasks",
  "/my-tasks",
  "/wallet",
  "/earnings",
  "/referrals",
  "/payment-info",
  "/verification",
  "/settings",
  "/profile",
  "/notifications",
  "/platform-fee",
  "/onboarding",
  "/admin",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const refParam = request.nextUrl.searchParams.get("ref")?.trim().toUpperCase();
  const existingRef = request.cookies.get("kensan_ref")?.value?.trim();
  if (
    refParam &&
    refParam !== "NONE" &&
    /^[A-Z0-9]{4,16}$/.test(refParam) &&
    (!existingRef || existingRef === "None" || existingRef === "NONE")
  ) {
    response.cookies.set("kensan_ref", refParam, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });
    const { data } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
    if (!data?.user && isProtectedPath(request.nextUrl.pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = `?next=${encodeURIComponent(
        request.nextUrl.pathname + request.nextUrl.search
      )}`;
      return NextResponse.redirect(loginUrl);
    }
  } else if (isProtectedPath(request.nextUrl.pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|kensan-cat.png|KensanTechnologies.png|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
