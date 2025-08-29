import { createHmac } from "crypto";

declare global {
  var otpStore: Map<string, { hashedCode: string; expires: number }> | undefined;
}

const AUTH_SECRET = process.env.AUTH_SECRET || "fallback-secret-change-in-production";

console.log("[DEBUG] AUTH_SECRET loaded:", AUTH_SECRET ? "exists" : "using fallback");
console.log("[DEBUG] AUTH_SECRET value:", AUTH_SECRET.substring(0, 10) + "...");


const otpStore: Map<string, { hashedCode: string; expires: number }> = global.otpStore || new Map();

if (process.env.NODE_ENV !== "production") {
  global.otpStore = otpStore;
}

export function generateOtp(): string {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  console.log("[DEBUG] Generated OTP:", code);
  return code;
}

export function saveOtp(email: string, code: string): void {
  const hashedCode = createHmac("sha256", AUTH_SECRET).update(code).digest("hex");
  const expires = Date.now() + 10 * 60 * 1000;
  otpStore.set(email, { hashedCode, expires });
  console.log("[DEBUG] Saved OTP for", email, "Code:", code, "Hashed:", hashedCode.substring(0, 10) + "...", "Expires:", new Date(expires).toISOString());
  console.log("[DEBUG] Current OTP store size:", otpStore.size);
  console.log("[DEBUG] OTP store contents:", Array.from(otpStore.entries()));
}

export function verifyOtp(email: string, code: string): boolean {
  console.log("[DEBUG] Verifying OTP for", email, "Code:", code);
  console.log("[DEBUG] Current OTP store size:", otpStore.size);
  console.log("[DEBUG] OTP store contents:", Array.from(otpStore.entries()));
  
  const stored = otpStore.get(email);
  if (!stored) {
    console.log("[DEBUG] No stored OTP found for", email);
    console.log("[DEBUG] Available emails:", Array.from(otpStore.keys()));
    return false;
  }
  
  console.log("[DEBUG] Found stored OTP:", stored.hashedCode.substring(0, 10) + "...", "Expires:", new Date(stored.expires).toISOString());
  
  if (Date.now() > stored.expires) {
    console.log("[DEBUG] OTP expired for", email);
    otpStore.delete(email);
    return false;
  }
  
  const hashedCode = createHmac("sha256", AUTH_SECRET).update(code).digest("hex");
  console.log("[DEBUG] Comparing hashes - Stored:", stored.hashedCode.substring(0, 10) + "...", "Input:", hashedCode.substring(0, 10) + "...");
  console.log("[DEBUG] Full stored hash:", stored.hashedCode);
  console.log("[DEBUG] Full input hash:", hashedCode);
  console.log("[DEBUG] Hash match:", stored.hashedCode === hashedCode);
  
  if (stored.hashedCode !== hashedCode) {
    console.log("[DEBUG] Hash mismatch for", email);
    return false;
  }
  
  console.log("[DEBUG] OTP verification successful for", email);
  otpStore.delete(email);
  return true;
}
