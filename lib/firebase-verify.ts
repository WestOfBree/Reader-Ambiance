import { createRemoteJWKSet, jwtVerify } from "jose";

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "reader-ambiance";

// Google's public keys for Firebase ID tokens; jose caches them
const jwks = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export type FirebaseUser = { uid: string; name: string; email?: string };

export const verifyIdToken = async (idToken: string): Promise<FirebaseUser> => {
  const { payload } = await jwtVerify(idToken, jwks, {
    issuer: `https://securetoken.google.com/${PROJECT_ID}`,
    audience: PROJECT_ID,
  });
  if (!payload.sub) throw new Error("Token has no subject");

  const email = typeof payload.email === "string" ? payload.email : undefined;
  const name =
    (typeof payload.name === "string" && payload.name) || email?.split("@")[0] || "Reader";
  return { uid: payload.sub, name, email };
};
