"use client";

import React, { useMemo, useState } from "react";
import {
  Settings2,
  Plus,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ArrowLeftRight,
  CheckCircle2,
  FileText,
  Layers,
  Palette,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Curriculum = "OBE" | "CBE";
type FontSizeOption = "sm" | "md" | "lg";
type ObeAssessmentMode =
  | "all_no_exam"
  | "all_with_exam"
  | "ca_and_exam"
  | "exam_only";

type PageSlot = "page1" | "page2";

type CbeSubjectBlock = {
  id: string;
  subjectName: string;
  strands: string[];
  page: PageSlot;
};

type ObeConfig = {
  schoolColor: string;
  fontSize: FontSizeOption;
  assessmentMode: ObeAssessmentMode;
  showClassAverage: boolean;
  showPositionInSubject: boolean;
  showDaysAbsent: boolean;
};

type ReportSettingProfile = {
  id: string;
  name: string;
  curriculum: Curriculum;
  obe: ObeConfig;
  cbeSubjects: CbeSubjectBlock[];
  updatedAt: string;
};

const COLOR_PRESETS = [
  { label: "Emerald", hex: "#059669" },
  { label: "Royal Blue", hex: "#2563eb" },
  { label: "Navy", hex: "#1e3a8a" },
  { label: "Crimson", hex: "#dc2626" },
  { label: "Amber", hex: "#d97706" },
  { label: "Slate", hex: "#334155" },
];

const ASSESSMENT_MODE_LABELS: Record<ObeAssessmentMode, string> = {
  all_no_exam: "All assessments and no exam",
  all_with_exam: "All assessments including exam",
  ca_and_exam: "CA and exam only",
  exam_only: "Exam only",
};

const DEFAULT_OBE_CONFIG: ObeConfig = {
  schoolColor: "#059669",
  fontSize: "md",
  assessmentMode: "all_with_exam",
  showClassAverage: true,
  showPositionInSubject: true,
  showDaysAbsent: true,
};

const INITIAL_CBE_SUBJECTS: CbeSubjectBlock[] = [
  {
    id: "cbe-subj-math",
    subjectName: "Mathematics",
    strands: [
      "Number & Operations",
      "Algebra & Patterns",
      "Geometry & Measurement",
      "Data Handling & Probability",
    ],
    page: "page1",
  },
  {
    id: "cbe-subj-eng",
    subjectName: "English Language",
    strands: [
      "Listening & Speaking",
      "Reading & Comprehension",
      "Writing & Composition",
    ],
    page: "page1",
  },
  {
    id: "cbe-subj-sis",
    subjectName: "siSwati",
    strands: ["Oral Communication", "Literature & Culture"],
    page: "page2",
  },
  {
    id: "cbe-subj-bio",
    subjectName: "Biology",
    strands: [
      "Cellular Systems",
      "Genetics & Evolution",
      "Ecology & Conservation",
    ],
    page: "page2",
  },
  {
    id: "cbe-subj-ict",
    subjectName: "ICT",
    strands: ["Digital Literacy"],
    page: "page2",
  },
];

const INITIAL_PROFILES: ReportSettingProfile[] = [
  {
    id: "prof-1",
    name: "Form 1–3 Term 1 OBE Standard",
    curriculum: "OBE",
    obe: { ...DEFAULT_OBE_CONFIG },
    cbeSubjects: INITIAL_CBE_SUBJECTS.map((s) => ({
      ...s,
      strands: [...s.strands],
    })),
    updatedAt: "2026-12-20",
  },
  {
    id: "prof-2",
    name: "CBE 2-Page Term Report",
    curriculum: "CBE",
    obe: { ...DEFAULT_OBE_CONFIG, schoolColor: "#1e3a8a" },
    cbeSubjects: INITIAL_CBE_SUBJECTS.map((s) => ({
      ...s,
      strands: [...s.strands],
    })),
    updatedAt: "2026-12-22",
  },
];

function cloneCbeSubjects(): CbeSubjectBlock[] {
  return INITIAL_CBE_SUBJECTS.map((s) => ({ ...s, strands: [...s.strands] }));
}

export default function ReportSettingsPage() {
  const [profiles, setProfiles] =
    useState<ReportSettingProfile[]>(INITIAL_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState<string>(
    INITIAL_PROFILES[0].id,
  );

  // Draft builder state (user names setting & selects OBE/CBE first)
  const [settingName, setSettingName] = useState<string>("");
  const [curriculum, setCurriculum] = useState<Curriculum | "">("");
  const [obeConfig, setObeConfig] = useState<ObeConfig>({
    ...DEFAULT_OBE_CONFIG,
  });
  const [cbeSubjects, setCbeSubjects] =
    useState<CbeSubjectBlock[]>(cloneCbeSubjects);

  // Drag-and-drop state for CBE two-page template
  const [draggedSubjectId, setDraggedSubjectId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const canConfigure = settingName.trim().length > 0 && curriculum !== "";

  const page1Subjects = useMemo(
    () => cbeSubjects.filter((s) => s.page === "page1"),
    [cbeSubjects],
  );
  const page2Subjects = useMemo(
    () => cbeSubjects.filter((s) => s.page === "page2"),
    [cbeSubjects],
  );

  const handleLoadProfile = (profile: ReportSettingProfile) => {
    setActiveProfileId(profile.id);
    setSettingName(profile.name);
    setCurriculum(profile.curriculum);
    setObeConfig({ ...profile.obe });
    setCbeSubjects(
      profile.cbeSubjects.map((s) => ({ ...s, strands: [...s.strands] })),
    );
    showNotice(`Loaded "${profile.name}".`);
  };

  const handleStartNew = () => {
    setActiveProfileId("");
    setSettingName("");
    setCurriculum("");
    setObeConfig({ ...DEFAULT_OBE_CONFIG });
    setCbeSubjects(cloneCbeSubjects());
  };

  const handleSaveProfile = () => {
    const trimmed = settingName.trim();
    if (!trimmed || !curriculum) return;

    const today = new Date().toISOString().slice(0, 10);
    const existing = profiles.find((p) => p.id === activeProfileId);

    if (existing) {
      const updated: ReportSettingProfile = {
        ...existing,
        name: trimmed,
        curriculum,
        obe: { ...obeConfig },
        cbeSubjects: cbeSubjects.map((s) => ({
          ...s,
          strands: [...s.strands],
        })),
        updatedAt: today,
      };
      setProfiles((prev) =>
        prev.map((p) => (p.id === existing.id ? updated : p)),
      );
      showNotice(`Updated report setting "${trimmed}".`);
    } else {
      const newId = `prof-${Date.now()}`;
      const created: ReportSettingProfile = {
        id: newId,
        name: trimmed,
        curriculum,
        obe: { ...obeConfig },
        cbeSubjects: cbeSubjects.map((s) => ({
          ...s,
          strands: [...s.strands],
        })),
        updatedAt: today,
      };
      setProfiles((prev) => [created, ...prev]);
      setActiveProfileId(newId);
      showNotice(`Created report setting "${trimmed}".`);
    }
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activeProfileId === id) {
      handleStartNew();
    }
    showNotice("Deleted report setting.");
  };

  // Move / reorder CBE subjects across Page 1 and Page 2
  const moveSubjectTo = (
    subjectId: string,
    targetPage: PageSlot,
    targetSubjectId?: string,
  ) => {
    setCbeSubjects((prev) => {
      const dragged = prev.find((s) => s.id === subjectId);
      if (!dragged) return prev;

      const remaining = prev.filter((s) => s.id !== subjectId);
      const updatedDragged: CbeSubjectBlock = {
        ...dragged,
        page: targetPage,
      };

      if (!targetSubjectId) {
        return [...remaining, updatedDragged];
      }

      const targetIndex = remaining.findIndex((s) => s.id === targetSubjectId);
      if (targetIndex === -1) {
        return [...remaining, updatedDragged];
      }

      const next = [...remaining];
      next.splice(targetIndex, 0, updatedDragged);
      return next;
    });
  };

  const handleSwapPage = (subjectId: string) => {
    setCbeSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? { ...s, page: s.page === "page1" ? "page2" : "page1" }
          : s,
      ),
    );
  };

  const handleReorderWithinPage = (
    subjectId: string,
    direction: "up" | "down",
  ) => {
    setCbeSubjects((prev) => {
      const target = prev.find((s) => s.id === subjectId);
      if (!target) return prev;

      const samePageIds = prev
        .filter((s) => s.page === target.page)
        .map((s) => s.id);
      const idx = samePageIds.indexOf(subjectId);
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= samePageIds.length) return prev;

      const swapId = samePageIds[swapIdx];
      const next = [...prev];
      const posA = next.findIndex((s) => s.id === subjectId);
      const posB = next.findIndex((s) => s.id === swapId);
      const temp = next[posA];
      next[posA] = next[posB];
      next[posB] = temp;
      return next;
    });
  };

  const previewFontClass =
    obeConfig.fontSize === "sm"
      ? "text-xs"
      : obeConfig.fontSize === "lg"
        ? "text-base"
        : "text-sm";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Reports &amp; Templates
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Report Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Name your report setting and choose OBE or CBE first to configure
            styling, assessment rules, or the two-page CBE strand layout.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleStartNew}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Setting
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSaveProfile}
            disabled={!canConfigure}
            className="gap-1.5"
          >
            <Settings2 className="h-3.5 w-3.5" />
            {activeProfileId ? "Update Setting" : "Save Setting"}
          </Button>
        </div>
      </div>

      {/* Saved Report Settings Strip */}
      {profiles.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Saved Report Settings
            </CardTitle>
            <CardDescription className="text-xs">
              Select an existing profile to load and edit it, or start a new one
              above.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {profiles.map((prof) => {
              const isSelected = prof.id === activeProfileId;
              return (
                <div
                  key={prof.id}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
                    isSelected
                      ? "border-primary bg-primary/5 font-semibold"
                      : "bg-background"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadProfile(prof)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <span>{prof.name}</span>
                    <Badge
                      variant="secondary"
                      className="font-mono text-[10px]"
                    >
                      {prof.curriculum}
                    </Badge>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProfile(prof.id)}
                    className="text-muted-foreground hover:text-destructive cursor-pointer pl-1"
                    aria-label={`Delete ${prof.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Step 1: Create Report Setting (Name + OBE/CBE) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-primary" />
            Create Report Setting
          </CardTitle>
          <CardDescription>
            Give the report setting a name and choose OBE or CBE before
            configuring its options.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="reportSettingName"
                className="text-sm font-medium"
              >
                Setting Name
              </label>
              <Input
                id="reportSettingName"
                placeholder="e.g. Term 1 Secondary Report"
                value={settingName}
                onChange={(e) => setSettingName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reportCurriculum" className="text-sm font-medium">
                Curriculum
              </label>
              <Select
                value={curriculum}
                onValueChange={(val) => {
                  if (val === "OBE" || val === "CBE") {
                    setCurriculum(val);
                  }
                }}
              >
                <SelectTrigger id="reportCurriculum" className="w-full">
                  <SelectValue placeholder="Choose OBE or CBE..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OBE">
                    OBE (Outcome-Based Education)
                  </SelectItem>
                  <SelectItem value="CBE">
                    CBE (Competency-Based Education)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gated Empty State */}
      {!canConfigure ? (
        <Card className="border-dashed">
          <CardContent className="py-14 text-center space-y-2">
            <Settings2 className="h-9 w-9 text-muted-foreground/60 mx-auto" />
            <h2 className="text-base font-semibold">
              Enter a setting name and select OBE or CBE
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Once both are set, OBE styling and assessment toggles or the CBE
              two-page drag-and-drop template will appear here.
            </p>
          </CardContent>
        </Card>
      ) : curriculum === "OBE" ? (
        /* OBE Settings */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Palette className="h-4 w-4 text-primary" />
                OBE Report Configuration
              </CardTitle>
              <CardDescription>
                Customize school branding, typography, assessment inclusion, and
                summary indicators.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* School Color & Font Size */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="schoolColorInput"
                    className="text-sm font-medium"
                  >
                    School Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="schoolColorInput"
                      type="color"
                      value={obeConfig.schoolColor}
                      onChange={(e) =>
                        setObeConfig((prev) => ({
                          ...prev,
                          schoolColor: e.target.value,
                        }))
                      }
                      className="h-10 w-12 rounded border border-input bg-background p-1 cursor-pointer"
                    />
                    <Input
                      value={obeConfig.schoolColor}
                      onChange={(e) =>
                        setObeConfig((prev) => ({
                          ...prev,
                          schoolColor: e.target.value,
                        }))
                      }
                      className="font-mono text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() =>
                          setObeConfig((prev) => ({
                            ...prev,
                            schoolColor: preset.hex,
                          }))
                        }
                        className="h-6 w-6 rounded-full border border-border cursor-pointer"
                        style={{ backgroundColor: preset.hex }}
                        title={preset.label}
                        aria-label={`Select ${preset.label}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="obeFontSize" className="text-sm font-medium">
                    Font Size
                  </label>
                  <Select
                    value={obeConfig.fontSize}
                    onValueChange={(val) => {
                      if (val === "sm" || val === "md" || val === "lg") {
                        setObeConfig((prev) => ({ ...prev, fontSize: val }));
                      }
                    }}
                  >
                    <SelectTrigger id="obeFontSize" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sm">Small (Compact)</SelectItem>
                      <SelectItem value="md">Medium (Standard)</SelectItem>
                      <SelectItem value="lg">Large (Accessible)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Assessment Display Choice */}
              <div className="space-y-2">
                <label
                  htmlFor="obeAssessmentMode"
                  className="text-sm font-medium"
                >
                  Assessment Display
                </label>
                <Select
                  value={obeConfig.assessmentMode}
                  onValueChange={(val) => {
                    if (
                      val === "all_no_exam" ||
                      val === "all_with_exam" ||
                      val === "ca_and_exam" ||
                      val === "exam_only"
                    ) {
                      setObeConfig((prev) => ({
                        ...prev,
                        assessmentMode: val,
                      }));
                    }
                  }}
                >
                  <SelectTrigger
                    id="obeAssessmentMode"
                    className="w-full sm:max-w-md"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_no_exam">
                      All assessments and no exam
                    </SelectItem>
                    <SelectItem value="all_with_exam">
                      All assessments including exam
                    </SelectItem>
                    <SelectItem value="ca_and_exam">
                      CA and exam only
                    </SelectItem>
                    <SelectItem value="exam_only">Exam only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Boolean Toggles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
                <label className="flex items-center justify-between gap-3 rounded-lg border p-3 cursor-pointer">
                  <span className="text-sm font-medium">Class average</span>
                  <input
                    type="checkbox"
                    checked={obeConfig.showClassAverage}
                    onChange={(e) =>
                      setObeConfig((prev) => ({
                        ...prev,
                        showClassAverage: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-lg border p-3 cursor-pointer">
                  <span className="text-sm font-medium">
                    Position in subject
                  </span>
                  <input
                    type="checkbox"
                    checked={obeConfig.showPositionInSubject}
                    onChange={(e) =>
                      setObeConfig((prev) => ({
                        ...prev,
                        showPositionInSubject: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-lg border p-3 cursor-pointer">
                  <span className="text-sm font-medium">Days absent</span>
                  <input
                    type="checkbox"
                    checked={obeConfig.showDaysAbsent}
                    onChange={(e) =>
                      setObeConfig((prev) => ({
                        ...prev,
                        showDaysAbsent: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              </div>
            </CardContent>
          </Card>

          {/* OBE Live Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Report Preview</CardTitle>
              <CardDescription className="text-xs">
                Live preview of your OBE report header and enabled fields.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-hidden bg-background">
                <div
                  className="px-4 py-3 text-white"
                  style={{ backgroundColor: obeConfig.schoolColor }}
                >
                  <div className="text-xs font-mono uppercase opacity-85">
                    OBE Report
                  </div>
                  <div className="font-bold text-sm truncate">
                    {settingName}
                  </div>
                </div>
                <div className={`p-4 space-y-2.5 ${previewFontClass}`}>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Assessments:</span>
                    <span className="font-medium text-right">
                      {ASSESSMENT_MODE_LABELS[obeConfig.assessmentMode]}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Class average:
                    </span>
                    <Badge
                      variant={
                        obeConfig.showClassAverage ? "default" : "secondary"
                      }
                    >
                      {obeConfig.showClassAverage ? "Shown" : "Hidden"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Position in subject:
                    </span>
                    <Badge
                      variant={
                        obeConfig.showPositionInSubject
                          ? "default"
                          : "secondary"
                      }
                    >
                      {obeConfig.showPositionInSubject ? "Shown" : "Hidden"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Days absent:</span>
                    <Badge
                      variant={
                        obeConfig.showDaysAbsent ? "default" : "secondary"
                      }
                    >
                      {obeConfig.showDaysAbsent ? "Shown" : "Hidden"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* CBE Two-Page Drag-and-Drop Template */
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-primary" />
              CBE Two-Page Template — Drag &amp; Drop Subjects
            </CardTitle>
            <CardDescription>
              Subjects have different numbers of strands. Drag subjects between
              Page 1 and Page 2 (or reorder within a page) to balance your
              two-page report.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {(
                [
                  {
                    page: "page1" as PageSlot,
                    title: "Page 1",
                    items: page1Subjects,
                  },
                  {
                    page: "page2" as PageSlot,
                    title: "Page 2",
                    items: page2Subjects,
                  },
                ] as const
              ).map(({ page, title, items }) => {
                const totalStrands = items.reduce(
                  (sum, s) => sum + s.strands.length,
                  0,
                );
                const isDropZoneActive = dragOverTarget === `zone:${page}`;

                return (
                  <div
                    key={page}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverTarget(`zone:${page}`);
                    }}
                    onDragLeave={() => setDragOverTarget(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id =
                        draggedSubjectId ||
                        e.dataTransfer.getData("text/plain");
                      if (id) moveSubjectTo(id, page);
                      setDraggedSubjectId(null);
                      setDragOverTarget(null);
                    }}
                    className={`rounded-xl border-2 border-dashed p-4 space-y-3 transition-colors min-h-[420px] ${
                      isDropZoneActive
                        ? "border-primary bg-primary/5"
                        : "border-border bg-muted/20"
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <div>
                        <h3 className="font-bold text-sm">{title}</h3>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {items.length} subjects • {totalStrands} total strands
                        </p>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs">
                        {settingName}
                      </Badge>
                    </div>

                    {items.length === 0 ? (
                      <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
                        Drop subjects here to place them on {title}.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {items.map((subj, index) => {
                          const isOverCard =
                            dragOverTarget === `card:${subj.id}`;
                          return (
                            <div
                              key={subj.id}
                              draggable
                              onDragStart={(e) => {
                                setDraggedSubjectId(subj.id);
                                e.dataTransfer.setData("text/plain", subj.id);
                              }}
                              onDragOver={(e) => {
                                e.preventDefault();
                                setDragOverTarget(`card:${subj.id}`);
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const id =
                                  draggedSubjectId ||
                                  e.dataTransfer.getData("text/plain");
                                if (id && id !== subj.id) {
                                  moveSubjectTo(id, page, subj.id);
                                }
                                setDraggedSubjectId(null);
                                setDragOverTarget(null);
                              }}
                              onDragEnd={() => {
                                setDraggedSubjectId(null);
                                setDragOverTarget(null);
                              }}
                              className={`rounded-lg border bg-background p-3.5 shadow-xs transition-all ${
                                isOverCard ? "ring-2 ring-primary" : ""
                              } ${draggedSubjectId === subj.id ? "opacity-50" : ""}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
                                  <div>
                                    <div className="font-semibold text-sm flex items-center gap-2">
                                      {subj.subjectName}
                                      <Badge
                                        variant="secondary"
                                        className="font-mono text-[10px]"
                                      >
                                        {subj.strands.length}{" "}
                                        {subj.strands.length === 1
                                          ? "strand"
                                          : "strands"}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0"
                                    disabled={index === 0}
                                    onClick={() =>
                                      handleReorderWithinPage(subj.id, "up")
                                    }
                                    aria-label={`Move ${subj.subjectName} up`}
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0"
                                    disabled={index === items.length - 1}
                                    onClick={() =>
                                      handleReorderWithinPage(subj.id, "down")
                                    }
                                    aria-label={`Move ${subj.subjectName} down`}
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-[11px] gap-1"
                                    onClick={() => handleSwapPage(subj.id)}
                                    title={`Move to ${page === "page1" ? "Page 2" : "Page 1"}`}
                                  >
                                    <ArrowLeftRight className="h-3 w-3" />
                                    {page === "page1" ? "Page 2" : "Page 1"}
                                  </Button>
                                </div>
                              </div>

                              {/* Variable-length strands list */}
                              <ul className="mt-2.5 pl-6 space-y-1 text-xs text-muted-foreground list-disc">
                                {subj.strands.map((strand) => (
                                  <li key={strand}>{strand}</li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
