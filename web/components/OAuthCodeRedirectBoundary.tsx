import { Suspense } from "react";
import { OAuthCodeRedirect } from "@/components/OAuthCodeRedirect";

export function OAuthCodeRedirectBoundary() {
  return (
    <Suspense fallback={null}>
      <OAuthCodeRedirect />
    </Suspense>
  );
}
