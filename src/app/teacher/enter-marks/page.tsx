"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Keyboard,
  Layers,
  Mic,
  MicOff,
  Save,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

type TeacherAllocation = {
  id: string;
  curriculum: Curriculum;
  className: string;
  streamName: string;
  subjectName: string;
  roleLabel: string;
};

type Learner = {
  id: string;
  admissionNo: string;
  fullName: string;
  className: string;
  streamName: string;
};

type ObeAssessmentOption = {
  id: string;
  label: string;
  maxScore: number;
};

type CbeStrandItem = {
  id: string;
  term: string;
  title: string;
};

type CbeRating =
  | "Excellent"
  | "Very Good"
  | "Good"
  | "Efficient"
  | "Not Efficient";

const CBE_RATINGS: CbeRating[] = [
  "Excellent",
  "Very Good",
  "Good",
  "Efficient",
  "Not Efficient",
];

const TEACHER_ALLOCATIONS: TeacherAllocation[] = [
  {
    id: "alloc-obe-f1a-math",
    curriculum: "OBE",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    roleLabel: "Focal & Subject Teacher",
  },
  {
    id: "alloc-obe-f1b-math",
    curriculum: "OBE",
    className: "Form 1",
    streamName: "Stream B",
    subjectName: "Mathematics",
    roleLabel: "Subject Teacher",
  },
  {
    id: "alloc-obe-f2a-ict",
    curriculum: "OBE",
    className: "Form 2",
    streamName: "Stream A",
    subjectName: "ICT",
    roleLabel: "Class & Subject Teacher",
  },
  {
    id: "alloc-cbe-f1a-math",
    curriculum: "CBE",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    roleLabel: "Focal & Subject Teacher",
  },
  {
    id: "alloc-cbe-f1b-math",
    curriculum: "CBE",
    className: "Form 1",
    streamName: "Stream B",
    subjectName: "Mathematics",
    roleLabel: "Subject Teacher",
  },
  {
    id: "alloc-cbe-f2a-ict",
    curriculum: "CBE",
    className: "Form 2",
    streamName: "Stream A",
    subjectName: "ICT",
    roleLabel: "Class & Subject Teacher",
  },
];

const OBE_ASSESSMENTS_BY_SUBJECT: Record<string, ObeAssessmentOption[]> = {
  Mathematics: [
    { id: "ca1", label: "Continuous Assessment 1 (CA 1)", maxScore: 20 },
    { id: "ca2", label: "Continuous Assessment 2 (CA 2)", maxScore: 20 },
    { id: "test1", label: "Mid-Term Test", maxScore: 30 },
    { id: "exam", label: "End-of-Term Exam", maxScore: 100 },
  ],
  ICT: [
    { id: "ca1", label: "Practical Task 1 (CA 1)", maxScore: 25 },
    { id: "ca2", label: "Practical Task 2 (CA 2)", maxScore: 25 },
    { id: "exam", label: "Term Theory & Practical Exam", maxScore: 100 },
  ],
};

const CBE_STRANDS_BY_SUBJECT: Record<string, CbeStrandItem[]> = {
  Mathematics: [
    {
      id: "m-t1-1",
      term: "Term 1, 2026",
      title: "Numbers, Factors & Multiples",
    },
    {
      id: "m-t1-2",
      term: "Term 1, 2026",
      title: "Integers & Directed Numbers",
    },
    {
      id: "m-t2-1",
      term: "Term 2, 2026",
      title: "Algebraic Expressions & Equations",
    },
    { id: "m-t2-2", term: "Term 2, 2026", title: "Angles, Lines & Polygons" },
    {
      id: "m-t3-1",
      term: "Term 3, 2026",
      title: "Data Collection, Charts & Mean",
    },
  ],
  ICT: [
    {
      id: "i-t1-1",
      term: "Term 1, 2026",
      title: "Computer Hardware, Software & Safety",
    },
    {
      id: "i-t1-2",
      term: "Term 1, 2026",
      title: "Word Processing & Document Layout",
    },
    {
      id: "i-t2-1",
      term: "Term 2, 2026",
      title: "Spreadsheets, Formulas & Charts",
    },
    {
      id: "i-t3-1",
      term: "Term 3, 2026",
      title: "Presentations & Digital Citizenship",
    },
  ],
};

const LAST_NAMES = [
  "Dlamini",
  "Nkambule",
  "Simelane",
  "Zwane",
  "Mamba",
  "Ndlovu",
  "Vilakati",
  "Maziya",
  "Shongwe",
  "Tsabedze",
];
const FIRST_NAMES = [
  "Sipho",
  "Nothando",
  "Lindiwe",
  "Bongani",
  "Zanele",
  "Muzi",
  "Thandi",
  "Bandile",
  "Nomcebo",
  "Sibusiso",
];

function buildLearnersForAllocations(
  allocations: TeacherAllocation[],
): Learner[] {
  const result: Learner[] = [];
  let seq = 1;

  for (const alloc of allocations) {
    for (let i = 0; i < 8; i++) {
      const last = LAST_NAMES[(seq + i) % LAST_NAMES.length];
      const first = FIRST_NAMES[(seq * 2 + i) % FIRST_NAMES.length];
      result.push({
        id: `${alloc.id}-lrn-${i + 1}`,
        admissionNo: `MDHS-2026-${String(seq).padStart(3, "0")}`,
        fullName: `${last} ${first}`,
        className: alloc.className,
        streamName: alloc.streamName,
      });
      seq++;
    }
  }

  return result;
}

function parseSpokenScore(transcript: string, maxScore: number): number | null {
  const cleaned = transcript.toLowerCase().trim();
  const numMatch = cleaned.match(/\b(\d{1,3}(?:\.\d+)?)\b/);
  if (numMatch) {
    const val = Number(numMatch[1]);
    if (!Number.isNaN(val) && val >= 0 && val <= maxScore) {
      return val;
    }
  }

  const wordMap: Record<string, number> = {
    zero: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
    twenty: 20,
  };

  for (const [word, val] of Object.entries(wordMap)) {
    if (new RegExp(`\\b${word}\\b`).test(cleaned) && val <= maxScore) {
      return val;
    }
  }

  return null;
}

function parseSpokenRating(transcript: string): CbeRating | null {
  const cleaned = transcript.toLowerCase().trim();
  if (cleaned.includes("not efficient") || cleaned.includes("inefficient")) {
    return "Not Efficient";
  }
  if (cleaned.includes("very good")) {
    return "Very Good";
  }
  if (cleaned.includes("excellent")) {
    return "Excellent";
  }
  if (cleaned.includes("efficient")) {
    return "Efficient";
  }
  if (cleaned.includes("good")) {
    return "Good";
  }
  return null;
}

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function EnterMarksPage() {
  const [curriculum, setCurriculum] = useState<Curriculum>("OBE");
  const [selectedAllocationIds, setSelectedAllocationIds] = useState<string[]>(
    [],
  );
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [selectedStrandId, setSelectedStrandId] = useState<string>("");

  // Keyed by `${assessmentId}:${learnerId}`
  const [obeScores, setObeScores] = useState<Record<string, string>>({});
  // Keyed by `${strandId}:${learnerId}`
  const [cbeRatings, setCbeRatings] = useState<Record<string, CbeRating>>({});

  // Voice entry state
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeVoiceIndex, setActiveVoiceIndex] = useState(0);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const availableAllocations = useMemo(
    () => TEACHER_ALLOCATIONS.filter((a) => a.curriculum === curriculum),
    [curriculum],
  );

  const selectedAllocations = useMemo(
    () =>
      availableAllocations.filter((a) => selectedAllocationIds.includes(a.id)),
    [availableAllocations, selectedAllocationIds],
  );

  const primaryAllocation = selectedAllocations[0] ?? null;

  const isAllocationSelectable = (alloc: TeacherAllocation) => {
    if (selectedAllocations.length === 0) return true;
    const base = selectedAllocations[0];
    return (
      alloc.className === base.className &&
      alloc.subjectName === base.subjectName
    );
  };

  const handleCurriculumChange = (nextCurr: Curriculum) => {
    stopListening();
    setCurriculum(nextCurr);
    setSelectedAllocationIds([]);
    setSelectedAssessmentId("");
    setSelectedStrandId("");
    setActiveVoiceIndex(0);
    setSaveMessage(null);
  };

  const toggleAllocation = (alloc: TeacherAllocation) => {
    stopListening();
    setSaveMessage(null);
    setActiveVoiceIndex(0);

    setSelectedAllocationIds((prev) => {
      if (prev.includes(alloc.id)) {
        const next = prev.filter((id) => id !== alloc.id);
        if (next.length === 0) {
          setSelectedAssessmentId("");
          setSelectedStrandId("");
        }
        return next;
      }

      if (prev.length === 0) {
        setSelectedAssessmentId("");
        setSelectedStrandId("");
        return [alloc.id];
      }

      const first = availableAllocations.find((item) => item.id === prev[0]);
      if (
        first &&
        first.className === alloc.className &&
        first.subjectName === alloc.subjectName
      ) {
        return [...prev, alloc.id];
      }

      setSelectedAssessmentId("");
      setSelectedStrandId("");
      return [alloc.id];
    });
  };

  const assessments = useMemo(() => {
    if (!primaryAllocation || curriculum !== "OBE") return [];
    return (
      OBE_ASSESSMENTS_BY_SUBJECT[primaryAllocation.subjectName] ?? [
        { id: "ca1", label: "Continuous Assessment 1", maxScore: 20 },
        { id: "exam", label: "Term Assessment", maxScore: 100 },
      ]
    );
  }, [primaryAllocation, curriculum]);

  const activeAssessment = useMemo(
    () => assessments.find((a) => a.id === selectedAssessmentId) ?? null,
    [assessments, selectedAssessmentId],
  );

  const strandsByTerm = useMemo(() => {
    if (!primaryAllocation || curriculum !== "CBE") return {};
    const list = CBE_STRANDS_BY_SUBJECT[primaryAllocation.subjectName] ?? [
      { id: "gen-t1", term: "Term 1, 2026", title: "Core Competency Strand 1" },
      { id: "gen-t2", term: "Term 2, 2026", title: "Core Competency Strand 2" },
    ];
    return list.reduce<Record<string, CbeStrandItem[]>>((acc, item) => {
      if (!acc[item.term]) acc[item.term] = [];
      acc[item.term].push(item);
      return acc;
    }, {});
  }, [primaryAllocation, curriculum]);

  const learners = useMemo(
    () => buildLearnersForAllocations(selectedAllocations),
    [selectedAllocations],
  );

  const readyForTable =
    selectedAllocations.length > 0 &&
    ((curriculum === "OBE" && Boolean(activeAssessment)) ||
      (curriculum === "CBE" && Boolean(selectedStrandId)));

  const focusLearnerInput = (idx: number) => {
    const target = inputRefs.current[idx];
    if (target) {
      target.focus();
      target.select();
    }
  };

  const advanceAfterEntry = (currentIdx: number) => {
    const nextIdx = currentIdx + 1;
    if (nextIdx < learners.length) {
      setActiveVoiceIndex(nextIdx);
      requestAnimationFrame(() => focusLearnerInput(nextIdx));
    } else {
      setActiveVoiceIndex(0);
      stopListening();
      setVoiceStatus("Reached the end of the learner list.");
    }
  };

  const handleObeScoreChange = (
    learnerId: string,
    rawValue: string,
    idx: number,
    autoMove: boolean,
  ) => {
    if (!activeAssessment) return;
    const key = `${activeAssessment.id}:${learnerId}`;
    setObeScores((prev) => ({ ...prev, [key]: rawValue }));

    if (autoMove && rawValue.trim() !== "") {
      advanceAfterEntry(idx);
    }
  };

  const handleCbeRatingSelect = (
    learnerId: string,
    rating: CbeRating,
    idx: number,
  ) => {
    if (!selectedStrandId) return;
    const key = `${selectedStrandId}:${learnerId}`;
    setCbeRatings((prev) => ({ ...prev, [key]: rating }));
    advanceAfterEntry(idx);
  };

  const stopListening = () => {
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition instances
      }
      recognitionRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  const toggleVoiceCommand = () => {
    if (!voiceEnabled) {
      setVoiceEnabled(true);
      setVoiceStatus(
        curriculum === "OBE"
          ? "Voice command enabled. Speak a number to record and move to the next learner."
          : "Voice command enabled. Say Excellent, Very Good, Good, Efficient, or Not Efficient.",
      );
      return;
    }

    if (isListening) {
      stopListening();
      setVoiceStatus("Voice listening paused.");
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const RecognitionCtor =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setVoiceStatus(
        "Voice recognition is not supported in this browser. Use keyboard entry or try Chrome/Edge.",
      );
      return;
    }

    const rec = new RecognitionCtor();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
      const targetLearner = learners[activeVoiceIndex];
      if (!targetLearner || !spoken) return;

      if (curriculum === "OBE" && activeAssessment) {
        const parsedScore = parseSpokenScore(spoken, activeAssessment.maxScore);
        if (parsedScore !== null) {
          const key = `${activeAssessment.id}:${targetLearner.id}`;
          setObeScores((prev) => ({ ...prev, [key]: String(parsedScore) }));
          setVoiceStatus(
            `Heard "${spoken}" → Recorded ${parsedScore} for ${targetLearner.fullName}.`,
          );
          advanceAfterEntry(activeVoiceIndex);
        } else {
          setVoiceStatus(
            `Heard "${spoken}". Say a score between 0 and ${activeAssessment.maxScore} for ${targetLearner.fullName}.`,
          );
        }
      } else if (curriculum === "CBE" && selectedStrandId) {
        const parsedRating = parseSpokenRating(spoken);
        if (parsedRating) {
          const key = `${selectedStrandId}:${targetLearner.id}`;
          setCbeRatings((prev) => ({ ...prev, [key]: parsedRating }));
          setVoiceStatus(
            `Heard "${spoken}" → Recorded "${parsedRating}" for ${targetLearner.fullName}.`,
          );
          advanceAfterEntry(activeVoiceIndex);
        } else {
          setVoiceStatus(
            `Heard "${spoken}". Say Excellent, Very Good, Good, Efficient, or Not Efficient.`,
          );
        }
      }
    };

    rec.onerror = () => {
      setIsListening(false);
      setVoiceStatus("Could not capture speech. Click Mic to try again.");
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
    setIsListening(true);
    setVoiceStatus(
      `Listening for ${learners[activeVoiceIndex]?.fullName ?? "current learner"}...`,
    );
    rec.start();
  };

  const handleSaveMarks = () => {
    setSaveMessage(
      `Saved ${curriculum} entries for ${learners.length} ${
        learners.length === 1 ? "learner" : "learners"
      } across ${selectedAllocations.length} ${
        selectedAllocations.length === 1 ? "allocation" : "allocations"
      }.`,
    );
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Academic Assessment Entry
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Enter Marks
          </h1>
          <p className="text-sm text-muted-foreground">
            Available to all subject, class, and focal teachers. Choose OBE or
            CBE, pick your allocation(s), and enter learner results.
          </p>
        </div>

        {saveMessage && (
          <Badge className="gap-1.5 py-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{saveMessage}</span>
          </Badge>
        )}
      </header>

      {/* Step 1: Choose OBE or CBE */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-primary" />
            1. Choose Curriculum Type
          </CardTitle>
          <CardDescription>
            Select OBE for numeric assessment marks or CBE for strand competency
            ratings.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant={curriculum === "OBE" ? "default" : "outline"}
            onClick={() => handleCurriculumChange("OBE")}
          >
            OBE (Marks)
          </Button>
          <Button
            type="button"
            variant={curriculum === "CBE" ? "default" : "outline"}
            onClick={() => handleCurriculumChange("CBE")}
          >
            CBE (Strand Ratings)
          </Button>
        </CardContent>
      </Card>

      {/* Step 2: Select Allocation(s) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-4 w-4 text-primary" />
            2. Select Allocation (Multiple Allowed for Same Class &amp; Subject)
          </CardTitle>
          <CardDescription>
            Click one or more streams that share the exact same{" "}
            <span className="font-medium text-foreground">Class</span> and{" "}
            <span className="font-medium text-foreground">Subject</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {availableAllocations.map((alloc) => {
            const isSelected = selectedAllocationIds.includes(alloc.id);
            const compatible = isAllocationSelectable(alloc);

            return (
              <button
                key={alloc.id}
                type="button"
                disabled={!compatible}
                onClick={() => toggleAllocation(alloc)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : compatible
                      ? "hover:border-foreground/30"
                      : "cursor-not-allowed opacity-45"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">
                    {alloc.className} • {alloc.streamName}
                  </span>
                  <Badge variant={isSelected ? "default" : "outline"}>
                    {alloc.subjectName}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {alloc.roleLabel}
                </p>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Step 3: Assessment (OBE) or Strand by Term (CBE) */}
      {selectedAllocations.length > 0 && curriculum === "OBE" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardCheck className="h-4 w-4 text-primary" />
              3. Select Assessment
            </CardTitle>
            <CardDescription>
              Choose the assessment for{" "}
              <span className="font-medium text-foreground">
                {primaryAllocation?.className} {primaryAllocation?.subjectName}
              </span>
              .
            </CardDescription>
          </CardHeader>
          <CardContent className="max-w-md">
            <Select
              value={selectedAssessmentId}
              onValueChange={(val) => {
                if (val) {
                  setSelectedAssessmentId(val);
                  setActiveVoiceIndex(0);
                }
              }}
            >
              <SelectTrigger aria-label="Select assessment">
                <SelectValue placeholder="Choose an assessment..." />
              </SelectTrigger>
              <SelectContent>
                {assessments.map((assess) => (
                  <SelectItem key={assess.id} value={assess.id}>
                    {assess.label} (Max: {assess.maxScore})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {selectedAllocations.length > 0 && curriculum === "CBE" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              3. Select Strand (Grouped by Term)
            </CardTitle>
            <CardDescription>
              Pick a strand under its term to load learners and record ratings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {Object.entries(strandsByTerm).map(([termName, items]) => (
              <div key={termName} className="space-y-2">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {termName}
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((strand) => {
                    const active = selectedStrandId === strand.id;
                    return (
                      <button
                        key={strand.id}
                        type="button"
                        onClick={() => {
                          setSelectedStrandId(strand.id);
                          setActiveVoiceIndex(0);
                        }}
                        className={`rounded-lg border p-3 text-left text-sm transition ${
                          active
                            ? "border-primary bg-primary/5 font-semibold ring-1 ring-primary"
                            : "hover:border-foreground/30"
                        }`}
                      >
                        {strand.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Step 4: Learner Entry Table */}
      {readyForTable && (
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4 text-primary" />
                  Learners ({learners.length})
                </CardTitle>
                <CardDescription className="flex items-center gap-1.5 mt-1">
                  <Keyboard className="h-3.5 w-3.5" />
                  {curriculum === "OBE"
                    ? `Type a mark (0–${activeAssessment?.maxScore}) and press Enter to move automatically to the next learner.`
                    : "Choose a rating for a learner to advance automatically to the next learner."}
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={voiceEnabled ? "secondary" : "outline"}
                  size="sm"
                  onClick={toggleVoiceCommand}
                  className="gap-1.5"
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-4 w-4 text-destructive" />
                      Stop Voice
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" />
                      {voiceEnabled
                        ? "Speak for Next Learner"
                        : "Voice Command"}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {voiceStatus && (
              <p className="mt-2 rounded-md bg-muted px-3 py-2 text-xs text-foreground">
                {voiceStatus}
              </p>
            )}
          </CardHeader>

          <CardContent className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-2.5 pr-3 font-mono">#</th>
                  <th className="py-2.5 px-3">Learner</th>
                  <th className="py-2.5 px-3">Class &amp; Stream</th>
                  {curriculum === "OBE" ? (
                    <th className="py-2.5 pl-3 w-44">
                      Mark (/{activeAssessment?.maxScore})
                    </th>
                  ) : (
                    <th className="py-2.5 pl-3">Competency Rating</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {learners.map((learner, idx) => {
                  const isCurrentVoiceTarget =
                    voiceEnabled && idx === activeVoiceIndex;

                  const obeKey = activeAssessment
                    ? `${activeAssessment.id}:${learner.id}`
                    : "";
                  const cbeKey = `${selectedStrandId}:${learner.id}`;
                  const currentRating = cbeRatings[cbeKey];

                  return (
                    <tr
                      key={learner.id}
                      onClick={() => setActiveVoiceIndex(idx)}
                      className={
                        isCurrentVoiceTarget
                          ? "bg-primary/5"
                          : "hover:bg-muted/40"
                      }
                    >
                      <td className="py-2.5 pr-3 font-mono text-xs text-muted-foreground">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium">{learner.fullName}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {learner.admissionNo}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-xs">
                        {learner.className} • {learner.streamName}
                      </td>

                      {curriculum === "OBE" ? (
                        <td className="py-2.5 pl-3">
                          <input
                            ref={(el) => {
                              inputRefs.current[idx] = el;
                            }}
                            type="number"
                            min={0}
                            max={activeAssessment?.maxScore ?? 100}
                            step="any"
                            value={obeScores[obeKey] ?? ""}
                            onFocus={() => setActiveVoiceIndex(idx)}
                            onChange={(e) =>
                              setObeScores((prev) => ({
                                ...prev,
                                [obeKey]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleObeScoreChange(
                                  learner.id,
                                  (e.currentTarget as HTMLInputElement).value,
                                  idx,
                                  true,
                                );
                              }
                            }}
                            placeholder={`0–${activeAssessment?.maxScore ?? 100}`}
                            aria-label={`Mark for ${learner.fullName}`}
                            className="h-9 w-28 rounded-md border bg-background px-2.5 font-mono text-sm"
                          />
                        </td>
                      ) : (
                        <td className="py-2.5 pl-3">
                          <div className="flex flex-wrap gap-1.5">
                            {CBE_RATINGS.map((rating) => {
                              const selected = currentRating === rating;
                              return (
                                <Button
                                  key={rating}
                                  type="button"
                                  size="sm"
                                  variant={selected ? "default" : "outline"}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCbeRatingSelect(
                                      learner.id,
                                      rating,
                                      idx,
                                    );
                                  }}
                                >
                                  {rating}
                                </Button>
                              );
                            })}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Bottom Save Bar */}
      {readyForTable && (
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-muted-foreground">
            {saveMessage ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {saveMessage}
              </span>
            ) : (
              <span>
                Ready to save {learners.length}{" "}
                {learners.length === 1 ? "learner" : "learners"} for{" "}
                <strong className="text-foreground">
                  {primaryAllocation?.className}{" "}
                  {primaryAllocation?.subjectName}
                </strong>
                .
              </span>
            )}
          </div>

          <Button type="button" onClick={handleSaveMarks} className="gap-1.5">
            <Save className="h-4 w-4" />
            Save Entries
          </Button>
        </div>
      )}
    </main>
  );
}
