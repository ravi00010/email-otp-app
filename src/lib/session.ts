const AUTH_SECRET = process.env.AUTH_SECRET || "dev-secret";
export const COOKIE_NAME = "session";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; 

function b64url(input: Buffer | string) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function sign(payload: string): Promise<Buffer> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(AUTH_SECRET);
  const messageData = encoder.encode(payload);
  
  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  
  const signature = await crypto.subtle.sign("HMAC", key, messageData);
  return Buffer.from(signature);
}


export async function createSession(email: string): Promise<string> {
  const payload = JSON.stringify({ email, iat: Date.now() });
  const sig = await sign(payload);
  return `${b64url(payload)}.${b64url(sig)}`;
}


export async function verifySession(token: string | undefined): Promise<{ email: string; iat: number } | null> {
  if (!token) return null;
  const [p, s] = token.split(".");
  if (!p || !s) return null;

  const payloadBuf = Buffer.from(p.replace(/-/g, "+").replace(/_/g, "/"), "base64");
  const sigBuf = Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
  const expected = await sign(payloadBuf.toString());

  if (
    sigBuf.length !== expected.length ||
    !sigBuf.equals(expected)
  ) {
    return null;
  }

  try {
    return JSON.parse(payloadBuf.toString("utf8")) as { email: string; iat: number };
  } catch {
    return null;
  }
}

