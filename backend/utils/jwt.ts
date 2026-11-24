import jwt, { type SignOptions } from "jsonwebtoken";

type ExpiresIn = NonNullable<SignOptions["expiresIn"]>;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return secret;
}

// Makes a signed token whose "sub" (subject) is the user's id.
export function createToken(userId: string): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "1h") as ExpiresIn;
  return jwt.sign({ sub: userId }, getJwtSecret(), { expiresIn });
}

// Checks the signature and expiry, and returns the user id inside the token.
// Throws if the token is fake, altered or expired.
export function verifyToken(token: string): string {
  const payload = jwt.verify(token, getJwtSecret());
  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("Malformed token");
  }
  return payload.sub;
}