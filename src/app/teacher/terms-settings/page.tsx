import React, { Suspense } from "react";
import {
  getSchoolCurrentAcademicYear,
  getTermsForSchool,
} from "@/app/actions/terms";
import TermsSettingsClient from "@/components/teacher/terms/TermsSettingsClient";

const ACADEMIC_YEAR_OPTIONS = ["2025", "2026", "2027"];

async function TermsLoader() {
  const currentAcademicYear = await getSchoolCurrentAcademicYear();
  const initialTerms = await getTermsForSchool(currentAcademicYear);

  const yearOptions = ACADEMIC_YEAR_OPTIONS.includes(currentAcademicYear)
    ? ACADEMIC_YEAR_OPTIONS
    : [currentAcademicYear, ...ACADEMIC_YEAR_OPTIONS];

  return (
    <TermsSettingsClient
      academicYear={currentAcademicYear}
      academicYearOptions={yearOptions}
      initialTerms={initialTerms}
    />
  );
}

function TermsFallback() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="h-8 w-56 rounded bg-muted animate-pulse" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-96 rounded-xl bg-muted animate-pulse lg:col-span-5" />
        <div className="h-96 rounded-xl bg-muted animate-pulse lg:col-span-7" />
      </div>
    </main>
  );
}

export default function TermsSettingsPage() {
  return (
    <Suspense fallback={<TermsFallback />}>
      <TermsLoader />
    </Suspense>
  );
}
