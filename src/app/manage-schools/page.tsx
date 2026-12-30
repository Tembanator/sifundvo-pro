import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import AdminSchoolsClient from "@/components/AdminSchoolsClient";
import { getSchoolsForAdmin } from "@/app/actions/schools";

async function AdminSchoolsLoader() {
  const initialSchools = await getSchoolsForAdmin();
  return <AdminSchoolsClient initialSchools={initialSchools} />;
}

function AdminSchoolsFallback() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="h-8 w-56 rounded bg-muted animate-pulse" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="h-24 rounded-xl bg-muted animate-pulse" />
        <div className="h-24 rounded-xl bg-muted animate-pulse" />
        <div className="h-24 rounded-xl bg-muted animate-pulse" />
        <div className="h-24 rounded-xl bg-muted animate-pulse" />
      </div>
      <div className="h-80 rounded-xl bg-muted animate-pulse" />
    </main>
  );
}

export default function AdminSchoolsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <Suspense fallback={<AdminSchoolsFallback />}>
        <AdminSchoolsLoader />
      </Suspense>
    </div>
  );
}
