import React, { Suspense } from "react";
import { getClassesForSchool } from "@/app/actions/classes";
import ClassesClient from "@/components/classes/ClassesClient";

async function ClassesLoader() {
  const initialClasses = await getClassesForSchool();
  return <ClassesClient initialClasses={initialClasses} />;
}

function ClassesFallback() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="h-8 w-56 rounded bg-muted animate-pulse" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-72 rounded-xl bg-muted animate-pulse lg:col-span-5" />
        <div className="h-72 rounded-xl bg-muted animate-pulse lg:col-span-7" />
      </div>
    </main>
  );
}

export default function ClassesPage() {
  return (
    <Suspense fallback={<ClassesFallback />}>
      <ClassesLoader />
    </Suspense>
  );
}
