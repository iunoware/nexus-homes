import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertiesClient } from "./(components)/properties-client";

export const metadata: Metadata = {
  title: "Properties | Nexus Homes",
  description:
    "Browse residential plots, commercial properties and agricultural land with clear titles, road access and nearby amenities.",
};

function PropertiesFallback() {
  return (
    <main className="min-h-screen bg-background">
      <div className="-mt-22 min-h-[100svh] bg-navy max-md:-mt-18" />
    </main>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<PropertiesFallback />}>
      <PropertiesClient />
    </Suspense>
  );
}
