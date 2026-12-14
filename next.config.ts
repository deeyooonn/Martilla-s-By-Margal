import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const nextConfig = (phase: string): NextConfig => ({
  // Keep production builds from replacing an active development server's files.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  // Firestore's REST serializer identifies Long values by constructor name.
  // Keep Google SDK internals out of the minifier so production writes work.
  serverExternalPackages: ["@google-cloud/firestore", "google-auth-library"],
  images: {
    unoptimized: true,
  },
});

export default nextConfig;
