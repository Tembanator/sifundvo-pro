"use client";

import React from "react";
import { NormalTeacherDashboard } from "@/components/dashboards/NormalTeacherDashboard";
import { ClassTeacherDashboard } from "@/components/dashboards/ClassTeacherDashboard";
import { FocalTeacherDashboard } from "@/components/dashboards/FocalTeacherDashboard";

export type DashboardRole = "normal" | "class" | "focal";

type FocalDashboardPageProps = {
  // Replace with session/profile role from your auth or database layer
  role?: DashboardRole;
};

export default function FocalDashboardPage({
  role = "focal",
}: FocalDashboardPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {role === "normal" && <NormalTeacherDashboard />}
      {role === "class" && <ClassTeacherDashboard />}
      {role === "focal" && <FocalTeacherDashboard />}
    </main>
  );
}
