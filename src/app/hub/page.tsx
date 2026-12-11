import React, { Suspense } from "react";
import { HubWorkspace } from "@/components/hub-workspace";

export default function HubPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper-50 flex items-center justify-center text-sm text-slate-600">
          Loading Booking Hub...
        </div>
      }
    >
      <HubWorkspace />
    </Suspense>
  );
}
