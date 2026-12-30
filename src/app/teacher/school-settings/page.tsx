import React, { Suspense } from "react";
import { getSchoolCurrentAcademicYear } from "@/app/actions/terms";
import SchoolSettingsPage from "@/components/school/SchoolSettingsPage";

const ACADEMIC_YEAR_OPTIONS = ["2025", "2026", "2027", "2028", "2029"];

async function SchoolSettingsLoader() {
  const currentAcademicYear = await getSchoolCurrentAcademicYear();
  const yearOptions = ACADEMIC_YEAR_OPTIONS.includes(currentAcademicYear)
    ? ACADEMIC_YEAR_OPTIONS
    : [currentAcademicYear, ...ACADEMIC_YEAR_OPTIONS];

  return (
    <SchoolSettingsPage
      initialCurrentAcademicYear={currentAcademicYear}
      academicYearOptions={yearOptions}
    />
  );
}

function SchoolSettingsFallback() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="h-8 w-56 rounded bg-muted animate-pulse" />
      <div className="h-44 rounded-xl bg-muted animate-pulse" />
      <div className="h-80 rounded-xl bg-muted animate-pulse" />
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<SchoolSettingsFallback />}>
      <SchoolSettingsLoader />
    </Suspense>
  );
}
