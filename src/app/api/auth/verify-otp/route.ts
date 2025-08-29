import { NextResponse } from "next/server";
import { verifyOtp } from "@/lib/otp";
import { cookies } from "next/headers";
import { COOKIE_NAME, COOKIE_MAX_AGE, createSession } from "@/lib/session";

export const runtime = 'nodejs';

type Body = { email?: string; code?: string };

export async function POST(req: Request) {
  try {
    console.log("[DEBUG] verify-otp endpoint called");
    
    const body = (await req.json()) as Body;
    console.log("[DEBUG] Raw request body:", body);
    
    const email = (body.email || "").trim().toLowerCase();
    const code = (body.code || "").trim();

    console.log("[DEBUG] Email:", email, "Code:", code);
    console.log("[DEBUG] Email length:", email.length, "Code length:", code.length);
    console.log("[DEBUG] Email includes @:", email.includes("@"));
    console.log("[DEBUG] Code is 6 digits:", /^\d{6}$/.test(code));

    if (!email.includes("@") || !/^\d{6}$/.test(code)) {
      console.log("[DEBUG] Invalid input validation failed");
      return NextResponse.json({ ok: false, error: "Invalid input" }, { status: 400 });
    }

    const valid = verifyOtp(email, code);
    console.log("[DEBUG] OTP verification result:", valid);
    
    if (!valid) {
      return NextResponse.json({ ok: false, error: "Invalid or expired code" }, { status: 401 });
    }

    const token = await createSession(email);
    const cookieStore = await cookies();
    cookieStore.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,      
      secure: process.env.NODE_ENV === "production", 
      sameSite: "lax",
      maxAge: COOKIE_MAX_AGE,
      path: "/",
    });

    console.log("[DEBUG] Cookie set, returning success");
    return NextResponse.json({ ok: true, redirect: "/hello" });
  } catch (error) {
    console.error("[DEBUG] Error in verify-otp:", error);
    return NextResponse.json({ ok: false, error: "Internal server error" }, { status: 500 });
  }
}
