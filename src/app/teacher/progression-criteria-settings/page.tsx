"use client";

import React, { useState } from "react";
import {
  GitBranch,
  Save,
  CheckCircle2,
  Scale,
  Award,
  TrendingUp,
  Layers,
  Plus,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AssessmentCategory = "CA" | "Exam";

type TermAssessmentConfig = {
  id: string;
  name: string;
  category: AssessmentCategory;
};

type PassRule = {
  passingMark: number;
  bestSubjectsCount: number;
  requirePassingSubject: boolean;
};

type TermCriteria = {
  termId: string;
  termName: string;
  caWeight: number;
  examWeight: number;
  assessments: TermAssessmentConfig[];
  promotion: PassRule;
  clearPass: PassRule;
};

type ClassLevelOption = {
  id: string;
  label: string;
};

const CLASS_LEVELS: ClassLevelOption[] = [
  { id: "form-1", label: "Form 1" },
  { id: "form-2", label: "Form 2" },
  { id: "form-3", label: "Form 3" },
  { id: "form-4", label: "Form 4" },
  { id: "form-5", label: "Form 5" },
  { id: "grade-7", label: "Grade 7" },
];

const AVAILABLE_ASSESSMENTS = [
  { id: "asm-ca", name: "Continuous Assessment" },
  { id: "asm-mid", name: "Mid-Term Test" },
  { id: "asm-test", name: "Class Test" },
  { id: "asm-practical", name: "Practical" },
  { id: "asm-exam", name: "End-of-Term Examination" },
];

function createDefaultTermCriteria(
  termId: string,
  termName: string,
): TermCriteria {
  return {
    termId,
    termName,
    caWeight: 40,
    examWeight: 60,
    assessments: [
      { id: "asm-ca", name: "Continuous Assessment", category: "CA" },
      { id: "asm-exam", name: "End-of-Term Examination", category: "Exam" },
    ],
    promotion: {
      passingMark: 40,
      bestSubjectsCount: 6,
      requirePassingSubject: true,
    },
    clearPass: {
      passingMark: 50,
      bestSubjectsCount: 6,
      requirePassingSubject: true,
    },
  };
}

function createInitialCriteriaByClass(): Record<string, TermCriteria[]> {
  const initial: Record<string, TermCriteria[]> = {};
  for (const level of CLASS_LEVELS) {
    initial[level.id] = [
      createDefaultTermCriteria("term-1", "Term 1"),
      createDefaultTermCriteria("term-2", "Term 2"),
      createDefaultTermCriteria("term-3", "Term 3"),
    ];
  }
  return initial;
}

export default function ProgressionCriteriaPage() {
  const [criteriaByClass, setCriteriaByClass] = useState<
    Record<string, TermCriteria[]>
  >(createInitialCriteriaByClass);
  const [selectedClassId, setSelectedClassId] = useState<string>("form-1");
  const [selectedTermId, setSelectedTermId] = useState<string>("term-1");

  // Add assessment controls
  const [assessmentToAddId, setAssessmentToAddId] = useState<string>("");
  const [assessmentToAddCategory, setAssessmentToAddCategory] =
    useState<AssessmentCategory>("CA");

  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const classTerms = criteriaByClass[selectedClassId] ?? [];
  const activeTerm =
    classTerms.find((t) => t.termId === selectedTermId) ?? classTerms[0];
  const selectedClassLabel =
    CLASS_LEVELS.find((c) => c.id === selectedClassId)?.label ??
    selectedClassId;

  const updateActiveTerm = (updater: (term: TermCriteria) => TermCriteria) => {
    setErrorMsg(null);
    setCriteriaByClass((prev) => ({
      ...prev,
      [selectedClassId]: (prev[selectedClassId] ?? []).map((term) =>
        term.termId === activeTerm?.termId ? updater(term) : term,
      ),
    }));
  };

  // Assessments not yet added to this term
  const unaddedAssessments = AVAILABLE_ASSESSMENTS.filter(
    (asm) => !activeTerm?.assessments.some((item) => item.id === asm.id),
  );

  const handleAddAssessment = () => {
    if (!activeTerm || !assessmentToAddId) return;
    const found = AVAILABLE_ASSESSMENTS.find((a) => a.id === assessmentToAddId);
    if (!found) return;

    updateActiveTerm((term) => ({
      ...term,
      assessments: [
        ...term.assessments,
        {
          id: found.id,
          name: found.name,
          category: assessmentToAddCategory,
        },
      ],
    }));

    setAssessmentToAddId("");
    setAssessmentToAddCategory("CA");
  };

  const handleDeleteAssessment = (assessmentId: string) => {
    updateActiveTerm((term) => ({
      ...term,
      assessments: term.assessments.filter((a) => a.id !== assessmentId),
    }));
  };

  const setAssessmentCategory = (
    assessmentId: string,
    category: AssessmentCategory,
  ) => {
    updateActiveTerm((term) => ({
      ...term,
      assessments: term.assessments.map((a) =>
        a.id === assessmentId ? { ...a, category } : a,
      ),
    }));
  };

  const handleCaWeightChange = (value: string) => {
    const parsed = Number(value);
    const ca = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(100, parsed));
    updateActiveTerm((term) => ({
      ...term,
      caWeight: ca,
      examWeight: 100 - ca,
    }));
  };

  const handleExamWeightChange = (value: string) => {
    const parsed = Number(value);
    const exam = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(100, parsed));
    updateActiveTerm((term) => ({
      ...term,
      examWeight: exam,
      caWeight: 100 - exam,
    }));
  };

  const updateRule = (
    ruleType: "promotion" | "clearPass",
    patch: Partial<PassRule>,
  ) => {
    updateActiveTerm((term) => ({
      ...term,
      [ruleType]: {
        ...term[ruleType],
        ...patch,
      },
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTerm) return;

    const weightSum = activeTerm.caWeight + activeTerm.examWeight;
    if (weightSum !== 100) {
      setErrorMsg(
        `CA weight (${activeTerm.caWeight}%) + Exam weight (${activeTerm.examWeight}%) must equal 100%.`,
      );
      return;
    }

    if (activeTerm.assessments.length === 0) {
      setErrorMsg(
        "Add at least one assessment to be considered for this term.",
      );
      return;
    }

    setErrorMsg(null);
    setFeedback(
      `Saved ${selectedClassLabel} • ${activeTerm.termName} criteria.`,
    );
    setTimeout(() => setFeedback(null), 3500);
  };

  if (!activeTerm) return null;

  const weightTotal = activeTerm.caWeight + activeTerm.examWeight;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            School &amp; Rules
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Progression Criteria
          </h1>
          <p className="text-sm text-muted-foreground">
            Add or remove term assessments, classify them as CA or Exam, set
            weights, and define promotion and clear pass rules per class level.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          <Badge variant="outline" className="font-mono text-xs gap-1">
            <Layers className="h-3.5 w-3.5 text-primary" />
            {selectedClassLabel} • {activeTerm.termName}
          </Badge>
        </div>
      </div>

      {/* Class Level & Term Selector Bar */}
      <Card>
        <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 w-full sm:w-64">
            <label htmlFor="classLevelSelect" className="text-sm font-medium">
              Class / Grade Level
            </label>
            <Select
              value={selectedClassId}
              onValueChange={(value) => {
                if (value) {
                  setSelectedClassId(value);
                  setAssessmentToAddId("");
                  setErrorMsg(null);
                }
              }}
            >
              <SelectTrigger
                id="classLevelSelect"
                className="w-full font-semibold"
              >
                <SelectValue placeholder="Select class or grade" />
              </SelectTrigger>
              <SelectContent>
                {CLASS_LEVELS.map((level) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium block">Term</span>
            <Tabs
              value={activeTerm.termId}
              onValueChange={(val) => {
                setSelectedTermId(val);
                setAssessmentToAddId("");
                setErrorMsg(null);
              }}
            >
              <TabsList>
                {classTerms.map((term) => (
                  <TabsTrigger key={term.termId} value={term.termId}>
                    {term.termName}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Term Assessments (Add, Classify, Delete) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GitBranch className="h-4 w-4 text-primary" />
              {selectedClassLabel} — {activeTerm.termName} Assessments
            </CardTitle>
            <CardDescription>
              Add assessments to be considered in {activeTerm.termName}, set
              each as CA or Exam, or remove any assessment you don&apos;t need.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add Assessment Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-3.5">
              <div className="flex-1 space-y-1.5">
                <label
                  htmlFor="addAssessmentSelect"
                  className="text-xs font-medium"
                >
                  Select Assessment to Add
                </label>
                <Select
                  value={assessmentToAddId}
                  onValueChange={(val) => {
                    if (val) setAssessmentToAddId(val);
                  }}
                  disabled={unaddedAssessments.length === 0}
                >
                  <SelectTrigger
                    id="addAssessmentSelect"
                    className="w-full bg-background"
                  >
                    <SelectValue
                      placeholder={
                        unaddedAssessments.length === 0
                          ? "All available assessments added"
                          : "Choose an assessment..."
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {unaddedAssessments.map((asm) => (
                      <SelectItem key={asm.id} value={asm.id}>
                        {asm.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-44 space-y-1.5">
                <label
                  htmlFor="addAssessmentCategory"
                  className="text-xs font-medium"
                >
                  Type
                </label>
                <Select
                  value={assessmentToAddCategory}
                  onValueChange={(val) => {
                    if (val === "CA" || val === "Exam") {
                      setAssessmentToAddCategory(val);
                    }
                  }}
                >
                  <SelectTrigger
                    id="addAssessmentCategory"
                    className="w-full bg-background font-mono text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CA" className="font-mono text-xs">
                      CA
                    </SelectItem>
                    <SelectItem value="Exam" className="font-mono text-xs">
                      Exam
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="button"
                onClick={handleAddAssessment}
                disabled={!assessmentToAddId}
                className="gap-1.5 shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add Assessment
              </Button>
            </div>

            {/* Selected Assessments List */}
            {activeTerm.assessments.length === 0 ? (
              <div className="rounded-lg border border-border bg-background py-8 text-center text-sm text-muted-foreground">
                No assessments added for {activeTerm.termName} yet. Use the form
                above to add one.
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeTerm.assessments.map((asm) => (
                  <div
                    key={asm.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border bg-background p-3.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-sm font-semibold truncate">
                        {asm.name}
                      </span>
                      <Badge
                        variant={
                          asm.category === "Exam" ? "default" : "secondary"
                        }
                        className="font-mono text-[10px]"
                      >
                        {asm.category}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-36">
                        <Select
                          value={asm.category}
                          onValueChange={(val) => {
                            if (val === "CA" || val === "Exam") {
                              setAssessmentCategory(asm.id, val);
                            }
                          }}
                        >
                          <SelectTrigger
                            aria-label={`Category for ${asm.name}`}
                            className="w-full font-mono text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem
                              value="CA"
                              className="font-mono text-xs"
                            >
                              CA
                            </SelectItem>
                            <SelectItem
                              value="Exam"
                              className="font-mono text-xs"
                            >
                              Exam
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Remove ${asm.name}`}
                        onClick={() => handleDeleteAssessment(asm.id)}
                        className="text-destructive hover:text-destructive shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 2. CA & Exam Weights */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Scale className="h-4 w-4 text-accent" />
                CA &amp; Exam Weights ({activeTerm.termName})
              </CardTitle>
              <Badge
                variant={weightTotal === 100 ? "default" : "destructive"}
                className="font-mono text-xs"
              >
                Total: {weightTotal}%
              </Badge>
            </div>
            <CardDescription>
              Set the percentage contribution of Continuous Assessment (CA) and
              Exam for {selectedClassLabel}.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="caWeight" className="text-sm font-medium">
                CA Weight (%)
              </label>
              <Input
                id="caWeight"
                type="number"
                min={0}
                max={100}
                className="font-mono"
                value={activeTerm.caWeight}
                onChange={(e) => handleCaWeightChange(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="examWeight" className="text-sm font-medium">
                Exam Weight (%)
              </label>
              <Input
                id="examWeight"
                type="number"
                min={0}
                max={100}
                className="font-mono"
                value={activeTerm.examWeight}
                onChange={(e) => handleExamWeightChange(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 3. Promotion & Clear Pass Rules */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Promotion Rules */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-primary" />
                Promotion Rules
              </CardTitle>
              <CardDescription>
                Criteria required for a learner in {selectedClassLabel} to be
                promoted.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="promoPassMark"
                    className="text-sm font-medium"
                  >
                    Passing Mark (%)
                  </label>
                  <Input
                    id="promoPassMark"
                    type="number"
                    min={0}
                    max={100}
                    className="font-mono"
                    value={activeTerm.promotion.passingMark}
                    onChange={(e) =>
                      updateRule("promotion", {
                        passingMark: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="promoBestSubjects"
                    className="text-sm font-medium"
                  >
                    Best Number of Subjects
                  </label>
                  <Input
                    id="promoBestSubjects"
                    type="number"
                    min={1}
                    max={20}
                    className="font-mono"
                    value={activeTerm.promotion.bestSubjectsCount}
                    onChange={(e) =>
                      updateRule("promotion", {
                        bestSubjectsCount: Math.max(
                          1,
                          Number(e.target.value) || 1,
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3.5 cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={activeTerm.promotion.requirePassingSubject}
                  onChange={(e) =>
                    updateRule("promotion", {
                      requirePassingSubject: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-4 w-4 accent-primary rounded"
                />
                <div className="space-y-0.5">
                  <span className="text-sm font-medium">
                    Consider Passing Required / Core Subject
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Learner must pass required key subject(s) in addition to the
                    aggregate/best subjects rule.
                  </p>
                </div>
              </label>
            </CardContent>
          </Card>

          {/* Clear Pass Rules */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-4 w-4 text-accent" />
                Clear Pass Rules
              </CardTitle>
              <CardDescription>
                Criteria required for a learner in {selectedClassLabel} to
                achieve a clear pass.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="clearPassMark"
                    className="text-sm font-medium"
                  >
                    Passing Mark (%)
                  </label>
                  <Input
                    id="clearPassMark"
                    type="number"
                    min={0}
                    max={100}
                    className="font-mono"
                    value={activeTerm.clearPass.passingMark}
                    onChange={(e) =>
                      updateRule("clearPass", {
                        passingMark: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="clearBestSubjects"
                    className="text-sm font-medium"
                  >
                    Best Number of Subjects
                  </label>
                  <Input
                    id="clearBestSubjects"
                    type="number"
                    min={1}
                    max={20}
                    className="font-mono"
                    value={activeTerm.clearPass.bestSubjectsCount}
                    onChange={(e) =>
                      updateRule("clearPass", {
                        bestSubjectsCount: Math.max(
                          1,
                          Number(e.target.value) || 1,
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3.5 cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={activeTerm.clearPass.requirePassingSubject}
                  onChange={(e) =>
                    updateRule("clearPass", {
                      requirePassingSubject: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-4 w-4 accent-primary rounded"
                />
                <div className="space-y-0.5">
                  <span className="text-sm font-medium">
                    Consider Passing Required / Core Subject
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Learner must pass required key subject(s) to qualify for a
                    clear pass.
                  </p>
                </div>
              </label>
            </CardContent>
          </Card>
        </div>

        {/* Validation & Save Bar */}
        {errorMsg && (
          <p className="text-sm font-medium text-destructive">{errorMsg}</p>
        )}

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button type="submit" className="gap-2">
            <Save className="h-4 w-4" />
            Save Criteria for {selectedClassLabel} ({activeTerm.termName})
          </Button>
        </div>
      </form>
    </main>
  );
}
