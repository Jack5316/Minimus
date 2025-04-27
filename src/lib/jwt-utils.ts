import jwt from "jsonwebtoken";

/**
 * Verifies a JWT token with fallback to development secret if needed
 * @param token The JWT token to verify
 * @returns The decoded token payload or throws an error if verification fails
 */
export function verifyJwtWithFallback<T>(token: string): T {
  try {
    // First try with the environment variable secret
    return jwt.verify(token, process.env.JWT_SECRET || "dev_secret") as T;
  } catch (error) {
    console.error("JWT verification error:", error);
    
    // In development or testing, try with the fallback secret
    if (process.env.NODE_ENV !== 'production') {
      try {
        const decoded = jwt.verify(token, "dev_secret") as T;
        console.log("JWT verified with fallback secret");
        return decoded;
      } catch (fallbackError) {
        console.error("JWT verification failed with fallback secret:", fallbackError);
        throw new Error("Authentication failed");
      }
    }
    
    // In production, don't try the fallback
    throw error;
  }
}
