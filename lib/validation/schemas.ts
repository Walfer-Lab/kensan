import { z } from "zod";

const REAL_NAME_REGEX = /^[\p{L}][\p{L}\s.'-]{1,98}$/u;
const FAKE_PHONE_DIGITS = new Set([
  "0000000000",
  "1111111111",
  "2222222222",
  "3333333333",
  "4444444444",
  "5555555555",
  "6666666666",
  "7777777777",
  "8888888888",
  "9999999999",
  "1234567890",
  "9876543210",
]);

function isValidSeriousPhone(val: string): boolean {
  const compact = val.replace(/[\s()-]/g, "");
  if (!/^\+?[0-9]{10,15}$/.test(compact)) return false;
  const digitsOnly = compact.replace(/\D/g, "");
  const last10 = digitsOnly.slice(-10);
  if (FAKE_PHONE_DIGITS.has(last10)) return false;
  if (/^(\d)\1{9}$/.test(last10)) return false;
  if (compact.startsWith("+91") || digitsOnly.length === 10) {
    return /^[6-9]\d{9}$/.test(last10);
  }
  return true;
}

export const fullNameField = z
  .string()
  .trim()
  .min(3, "Enter your real full name as printed on official ID.")
  .max(100, "Name cannot exceed 100 characters.")
  .refine((v) => REAL_NAME_REGEX.test(v) && v.includes(" "), {
    message: "Enter your complete first and last name using letters only.",
  });

export const phoneField = z
  .string()
  .trim()
  .refine(isValidSeriousPhone, {
    message: "Enter a valid active mobile number with country code (for example +91 98234 56789).",
  });

export const emailOtpSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  referralCode: z
    .string()
    .trim()
    .max(16)
    .optional()
    .refine((val) => !val || /^[A-Z0-9]{4,16}$/i.test(val), {
      message: "Referral code must be 4 to 16 letters or digits.",
    }),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  token: z
    .string()
    .trim()
    .regex(/^\d{6,8}$/, "Enter the 6-digit verification code sent to your email."),
  referralCode: z.string().trim().max(16).optional(),
});

export const onboardingSchema = z
  .object({
    fullName: fullNameField,
    phone: phoneField,
    country: z.string().trim().min(2, "Select your country.").max(80),
    state: z.string().trim().min(2, "Select or enter your state / province.").max(80),
    addressLine: z.string().trim().min(5, "Enter your complete street address or locality.").max(180),
    city: z.string().trim().min(2, "Enter your city.").max(80),
    postalCode: z
      .string()
      .trim()
      .min(4, "Enter a valid PIN / postal code.")
      .max(12)
      .regex(/^[A-Z0-9\s-]{4,12}$/i, "Enter a valid PIN or postal code."),
    bankHolderName: fullNameField,
    bankAccountNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{9,18}$/, "Enter a valid 9 to 18 digit bank account number."),
    confirmBankAccountNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{9,18}$/, "Re-enter your 9 to 18 digit bank account number."),
    bankIfsc: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid 11-character IFSC code (for example HDFC0001234)."),
    consentAccurate: z.literal(true, {
      error: "Confirm that your legal name and bank account belong to you.",
    }),
  })
  .refine((data) => data.bankAccountNumber === data.confirmBankAccountNumber, {
    message: "Bank account numbers do not match.",
    path: ["confirmBankAccountNumber"],
  });

export const bankDetailsSchema = z
  .object({
    bankHolderName: fullNameField,
    bankAccountNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{9,18}$/, "Enter a valid 9 to 18 digit bank account number."),
    confirmBankAccountNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{9,18}$/, "Re-enter your 9 to 18 digit bank account number."),
    bankIfsc: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid 11-character IFSC code (for example HDFC0001234)."),
    consentAccurate: z.literal(true, {
      error: "Confirm that this bank account belongs to you.",
    }),
  })
  .refine((data) => data.bankAccountNumber === data.confirmBankAccountNumber, {
    message: "Bank account numbers do not match.",
    path: ["confirmBankAccountNumber"],
  });

export const submissionSchema = z.object({
  applicationId: z.string().uuid("Invalid application identifier."),
  mode: z.enum(["draft", "submit"]),
  payload: z.record(z.string(), z.string().max(4000)),
});

export const withdrawalSchema = z.object({
  amountInr: z
    .number()
    .int("Enter a whole rupee amount.")
    .min(100, "Payout requests start at ₹100.")
    .max(500000, "Single transfer limit is ₹5,00,000."),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  topic: z.enum(["assignments", "payouts", "verification", "partnerships", "other"]),
  message: z.string().trim().min(15, "Share at least a short sentence describing your question.").max(2000),
});

export const profileUpdateSchema = z.object({
  fullName: fullNameField,
  phone: phoneField,
  country: z.string().trim().min(2, "Select your country.").max(80),
  state: z.string().trim().min(2, "Select your state or province.").max(80),
  addressLine: z.string().trim().min(5, "Enter your complete street address or locality.").max(180),
  city: z.string().trim().min(2, "Enter your city.").max(80),
  postalCode: z
    .string()
    .trim()
    .min(4, "Enter a valid PIN / postal code.")
    .max(12)
    .regex(/^[A-Z0-9\s-]{4,12}$/i, "Enter a valid PIN or postal code."),
});
