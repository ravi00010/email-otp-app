import { NextResponse } from "next/server";
import { generateOtp, saveOtp } from "@/lib/otp";


export const runtime = 'nodejs';

type Body = { email?: string };

export async function POST(req: Request) {
  try {
    console.log("[DEBUG] request-otp endpoint called");
    console.log("[DEBUG] AUTH_SECRET in API:", process.env.AUTH_SECRET ? "exists" : "missing");
    console.log("[DEBUG] AUTH_SECRET value in API:", process.env.AUTH_SECRET?.substring(0, 10) + "...");
    
    const body = (await req.json()) as Body;
    console.log("[DEBUG] Raw request body:", body);
    
    const email = (body.email || "").trim().toLowerCase();

    console.log("[DEBUG] Request email:", body.email, "Processed email:", email);

    if (!email || !email.includes("@")) {
      console.log("[DEBUG] Invalid email validation failed");
      return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 });
    }

    const code = generateOtp();
    saveOtp(email, code);

    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV] OTP for ${email}: ${code}`);
      return NextResponse.json({ ok: true, devCode: code });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[DEBUG] Error in request-otp:", error);
    return NextResponse.json({ ok: false, error: "Internal server error" }, { status: 500 });
  }
}
