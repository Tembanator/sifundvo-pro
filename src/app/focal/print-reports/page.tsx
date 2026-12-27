"use client";

import React, { useMemo, useState } from "react";
import {
  Printer,
  Download,
  FileText,
  Users,
  CheckCircle2,
  Loader2,
  BookOpen,
  Layers,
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
type ScopeMode = "class" | "stream" | "individual";
type FontSizeOption = "sm" | "md" | "lg";
type ObeAssessmentMode =
  | "all_no_exam"
  | "all_with_exam"
  | "ca_and_exam"
  | "exam_only";
type PageSlot = "page1" | "page2";
type CompetencyLevel = "EE" | "ME" | "AE" | "BE";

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

type ReportSettingTemplate = {
  id: string;
  name: string;
  curriculum: Curriculum;
  obe: ObeConfig;
  cbeSubjects: CbeSubjectBlock[];
};

type Learner = {
  id: string;
  admissionNo: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  className: string;
  streamName: string;
  daysAbsent: number;
};

type ObeSubjectScore = {
  subjectName: string;
  ca1: number;
  ca2: number;
  test1: number;
  exam: number;
  positionInSubject: number;
  classAverage: number;
  teacherComment: string;
};

type CbeStrandRating = {
  strandName: string;
  level: CompetencyLevel;
  remark: string;
};

type LearnerTermReport = {
  learner: Learner;
  term: string;
  obeSubjects: ObeSubjectScore[];
  cbeRatingsBySubject: Record<string, CbeStrandRating[]>;
  classTeacherComment: string;
  principalComment: string;
};

const SCHOOL_NAME = "Mater Dolorosa High School";
const TERM_OPTIONS = ["Term 1, 2026", "Term 2, 2026", "Term 3, 2026"];
const CLASS_OPTIONS = ["Form 1", "Form 2", "Form 3"];
const STREAM_OPTIONS = ["Stream A", "Stream B"];

const REPORT_TEMPLATES: ReportSettingTemplate[] = [
  {
    id: "tpl-obe-standard",
    name: "OBE Standard Term Report",
    curriculum: "OBE",
    obe: {
      schoolColor: "#059669",
      fontSize: "md",
      assessmentMode: "all_with_exam",
      showClassAverage: true,
      showPositionInSubject: true,
      showDaysAbsent: true,
    },
    cbeSubjects: [],
  },
  {
    id: "tpl-obe-ca-exam",
    name: "OBE CA & Exam Summary",
    curriculum: "OBE",
    obe: {
      schoolColor: "#1e3a8a",
      fontSize: "sm",
      assessmentMode: "ca_and_exam",
      showClassAverage: true,
      showPositionInSubject: false,
      showDaysAbsent: true,
    },
    cbeSubjects: [],
  },
  {
    id: "tpl-cbe-two-page",
    name: "CBE Two-Page Learner Report",
    curriculum: "CBE",
    obe: {
      schoolColor: "#059669",
      fontSize: "md",
      assessmentMode: "all_with_exam",
      showClassAverage: false,
      showPositionInSubject: false,
      showDaysAbsent: true,
    },
    cbeSubjects: [
      {
        id: "cbe-s-math",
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
        id: "cbe-s-eng",
        subjectName: "English Language",
        strands: [
          "Listening & Speaking",
          "Reading & Comprehension",
          "Writing & Composition",
        ],
        page: "page1",
      },
      {
        id: "cbe-s-sis",
        subjectName: "siSwati",
        strands: ["Oral Communication", "Literature & Culture"],
        page: "page2",
      },
      {
        id: "cbe-s-ict",
        subjectName: "ICT",
        strands: [
          "Computer Systems & Networks",
          "Spreadsheets & Data",
          "Presentation & Document Design",
        ],
        page: "page2",
      },
      {
        id: "cbe-s-sci",
        subjectName: "Integrated Science",
        strands: ["Living Organisms", "Matter & Energy"],
        page: "page2",
      },
    ],
  },
];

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
  "Kunene",
  "Mkhonta",
  "Gamedze",
  "Sikhondze",
  "Mabuza",
  "Magagula",
  "Hlophe",
  "Nxumalo",
  "Bhembe",
  "Lukhele",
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
  "Phumlile",
  "Celani",
  "Temalangeni",
  "Mthunzi",
  "Khanyisile",
  "Sandile",
  "Lungile",
  "Jabulani",
  "Nonhlanhla",
  "Sanele",
];

const MIDDLE_NAMES = [
  "Mandla",
  "Grace",
  "Thabo",
  "Phiwayinkhosi",
  "Nomsa",
  "Bhekisisa",
  "Ayanda",
  "Vusi",
  "Zodwa",
  "Nkosinathi",
];

const COUNTS_BY_CLASS: Record<string, number> = {
  "Form 1": 200,
  "Form 2": 20,
  "Form 3": 20,
};

function generateLearners(): Learner[] {
  const list: Learner[] = [];
  let num = 1;

  for (const className of CLASS_OPTIONS) {
    const classTotal = COUNTS_BY_CLASS[className] ?? 20;
    const perStream = Math.floor(classTotal / STREAM_OPTIONS.length);
    const remainder = classTotal % STREAM_OPTIONS.length;

    STREAM_OPTIONS.forEach((streamName, streamIdx) => {
      const countForStream = perStream + (streamIdx < remainder ? 1 : 0);
      for (let slot = 0; slot < countForStream; slot++) {
        const index = num - 1;
        const lastName = LAST_NAMES[index % LAST_NAMES.length];
        const firstName = FIRST_NAMES[(index * 3 + slot) % FIRST_NAMES.length];
        const middleName =
          num % 3 === 0
            ? undefined
            : MIDDLE_NAMES[(index + slot) % MIDDLE_NAMES.length];

        list.push({
          id: `lrn-${num}`,
          admissionNo: `MDHS-2026-${String(num).padStart(3, "0")}`,
          lastName,
          firstName,
          middleName,
          className,
          streamName,
          daysAbsent: (num * 7) % 6,
        });
        num++;
      }
    });
  }

  return list;
}

const LEARNERS: Learner[] = generateLearners();

function formatLearnerName(learner: Learner): string {
  return [
    learner.lastName.trim(),
    learner.firstName.trim(),
    learner.middleName?.trim(),
  ]
    .filter(Boolean)
    .join(" ");
}

function buildMockReport(learner: Learner, term: string): LearnerTermReport {
  const seed = Number(learner.id.replace(/\D/g, "")) || 1;
  const shift = (seed * 3) % 14;

  const baseObe: ObeSubjectScore[] = [
    {
      subjectName: "Mathematics",
      ca1: Math.min(100, 74 + shift),
      ca2: Math.min(100, 78 + (shift % 9)),
      test1: Math.min(100, 72 + (shift % 11)),
      exam: Math.min(100, 76 + (shift % 12)),
      positionInSubject: ((seed - 1) % 25) + 1,
      classAverage: 74.5,
      teacherComment: "Consistent problem-solving skills.",
    },
    {
      subjectName: "English Language",
      ca1: Math.min(100, 70 + (shift % 10)),
      ca2: Math.min(100, 75 + (shift % 8)),
      test1: Math.min(100, 71 + (shift % 12)),
      exam: Math.min(100, 73 + (shift % 10)),
      positionInSubject: ((seed + 2) % 25) + 1,
      classAverage: 71.2,
      teacherComment: "Good comprehension; expand vocabulary.",
    },
    {
      subjectName: "siSwati",
      ca1: Math.min(100, 79 + (shift % 7)),
      ca2: Math.min(100, 81 + (shift % 6)),
      test1: Math.min(100, 77 + (shift % 9)),
      exam: Math.min(100, 80 + (shift % 8)),
      positionInSubject: ((seed + 4) % 25) + 1,
      classAverage: 76.8,
      teacherComment: "Strong oral and written expression.",
    },
    {
      subjectName: "ICT",
      ca1: Math.min(100, 82 + (shift % 8)),
      ca2: Math.min(100, 85 + (shift % 6)),
      test1: Math.min(100, 80 + (shift % 10)),
      exam: Math.min(100, 84 + (shift % 7)),
      positionInSubject: ((seed + 6) % 25) + 1,
      classAverage: 78.4,
      teacherComment: "Confident with practical productivity tasks.",
    },
  ];

  const levels: CompetencyLevel[] = ["EE", "ME", "AE", "ME"];
  const cbeRatingsBySubject: Record<string, CbeStrandRating[]> = {};

  for (const tpl of REPORT_TEMPLATES) {
    if (tpl.curriculum !== "CBE") continue;
    for (let sIdx = 0; sIdx < tpl.cbeSubjects.length; sIdx++) {
      const subj = tpl.cbeSubjects[sIdx];
      cbeRatingsBySubject[subj.subjectName] = subj.strands.map(
        (strand, idx) => {
          const lvl = levels[(seed + sIdx + idx) % levels.length];
          return {
            strandName: strand,
            level: lvl,
            remark:
              lvl === "EE"
                ? "Exceeds expected competency consistently."
                : lvl === "ME"
                  ? "Meets expected competency standards."
                  : lvl === "AE"
                    ? "Approaching competency; guided practice advised."
                    : "Below expectation; extra support needed.",
          };
        },
      );
    }
  }

  return {
    learner,
    term,
    obeSubjects: baseObe,
    cbeRatingsBySubject,
    classTeacherComment:
      "Shows steady effort across lessons and participates well in class activities.",
    principalComment:
      "Keep up the determination and aim even higher next term.",
  };
}

function getObeFinalMark(
  score: ObeSubjectScore,
  mode: ObeAssessmentMode,
): number {
  if (mode === "exam_only") return score.exam;
  if (mode === "ca_and_exam") {
    const caAvg = (score.ca1 + score.ca2) / 2;
    return Number((caAvg * 0.4 + score.exam * 0.6).toFixed(1));
  }
  if (mode === "all_no_exam") {
    return Number(((score.ca1 + score.ca2 + score.test1) / 3).toFixed(1));
  }
  const caAvg = (score.ca1 + score.ca2 + score.test1) / 3;
  return Number((caAvg * 0.4 + score.exam * 0.6).toFixed(1));
}

export default function PrintReportPage() {
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [scopeMode, setScopeMode] = useState<ScopeMode | "">("");
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedStream, setSelectedStream] = useState<string>("");
  const [selectedLearnerId, setSelectedLearnerId] = useState<string>("");

  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedTemplate = useMemo(
    () => REPORT_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? null,
    [selectedTemplateId],
  );

  const canChooseScope = Boolean(selectedTerm && selectedTemplate);

  const individualLearners = useMemo(() => {
    if (scopeMode !== "individual" || !selectedClass || !selectedStream)
      return [];
    return LEARNERS.filter(
      (l) => l.className === selectedClass && l.streamName === selectedStream,
    );
  }, [scopeMode, selectedClass, selectedStream]);

  const isScopeComplete = useMemo(() => {
    if (!canChooseScope || !scopeMode) return false;
    if (scopeMode === "class") return Boolean(selectedClass);
    if (scopeMode === "stream") return Boolean(selectedStream);
    if (scopeMode === "individual") {
      return Boolean(selectedClass && selectedStream && selectedLearnerId);
    }
    return false;
  }, [
    canChooseScope,
    scopeMode,
    selectedClass,
    selectedStream,
    selectedLearnerId,
  ]);

  const matchingLearners = useMemo(() => {
    if (!isScopeComplete || !scopeMode) return [];
    if (scopeMode === "class") {
      return LEARNERS.filter((l) => l.className === selectedClass);
    }
    if (scopeMode === "stream") {
      return LEARNERS.filter((l) => l.streamName === selectedStream);
    }
    return LEARNERS.filter((l) => l.id === selectedLearnerId);
  }, [
    isScopeComplete,
    scopeMode,
    selectedClass,
    selectedStream,
    selectedLearnerId,
  ]);

  const reports = useMemo<LearnerTermReport[]>(() => {
    if (!selectedTerm || !selectedTemplate || matchingLearners.length === 0)
      return [];
    return matchingLearners.map((learner) =>
      buildMockReport(learner, selectedTerm),
    );
  }, [selectedTerm, selectedTemplate, matchingLearners]);

  const handleScopeModeChange = (nextMode: ScopeMode) => {
    setScopeMode(nextMode);
    setSelectedClass("");
    setSelectedStream("");
    setSelectedLearnerId("");
  };

  const handleIndividualClassChange = (nextClass: string) => {
    setSelectedClass(nextClass);
    setSelectedStream("");
    setSelectedLearnerId("");
  };

  const handleIndividualStreamChange = (nextStream: string) => {
    setSelectedStream(nextStream);
    setSelectedLearnerId("");
  };

  const handleBrowserPrint = () => {
    if (reports.length === 0) return;
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!selectedTemplate || reports.length === 0) return;

    setIsDownloadingPdf(true);
    setFeedback(null);

    try {
      const { pdf, Document, Page, View, Text, StyleSheet } =
        await import("@react-pdf/renderer");

      const baseFontSize =
        selectedTemplate.obe.fontSize === "sm"
          ? 8.5
          : selectedTemplate.obe.fontSize === "lg"
            ? 10.5
            : 9.5;
      const accentColor = selectedTemplate.obe.schoolColor || "#059669";

      const pdfStyles = StyleSheet.create({
        page: {
          padding: 24,
          fontSize: baseFontSize,
          fontFamily: "Helvetica",
          color: "#0f172a",
          backgroundColor: "#ffffff",
        },
        headerBanner: {
          backgroundColor: accentColor,
          color: "#ffffff",
          padding: 12,
          borderRadius: 6,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        },
        cbeHeaderBanner: {
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: 12,
          borderRadius: 6,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        },
        headerEyebrow: {
          fontSize: 7.5,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          opacity: 0.9,
          marginBottom: 2,
        },
        cbeEyebrow: {
          fontSize: 7.5,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          color: "#34d399",
          marginBottom: 2,
        },
        schoolTitle: {
          fontSize: 13,
          fontWeight: "bold",
        },
        headerRight: {
          alignItems: "flex-end",
          fontSize: 8.5,
        },
        headerSub: {
          fontSize: 7.5,
          opacity: 0.9,
          marginTop: 2,
        },
        metaGrid: {
          flexDirection: "row",
          justifyContent: "space-between",
          backgroundColor: "#f8fafc",
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 6,
          padding: 8,
          marginBottom: 12,
        },
        metaItem: {
          flex: 1,
          paddingRight: 6,
        },
        metaLabel: {
          fontSize: 7.5,
          color: "#64748b",
          marginBottom: 2,
        },
        metaValue: {
          fontSize: 8.5,
          fontWeight: "bold",
          color: "#0f172a",
        },
        table: {
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 4,
          overflow: "hidden",
          marginBottom: 12,
        },
        tableHeaderRow: {
          flexDirection: "row",
          backgroundColor: accentColor,
          color: "#ffffff",
          paddingVertical: 6,
          paddingHorizontal: 6,
          fontWeight: "bold",
          fontSize: 8,
        },
        cbeTableHeaderRow: {
          flexDirection: "row",
          backgroundColor: "#f8fafc",
          borderBottomWidth: 1,
          borderBottomColor: "#e2e8f0",
          paddingVertical: 5,
          paddingHorizontal: 8,
          fontWeight: "bold",
          fontSize: 8,
          color: "#475569",
        },
        tableRow: {
          flexDirection: "row",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          paddingVertical: 5,
          paddingHorizontal: 6,
          alignItems: "center",
        },
        tableRowAlt: {
          backgroundColor: "#f8fafc",
        },
        colSubject: {
          flex: 1.4,
          fontWeight: "bold",
        },
        colNum: {
          width: 40,
          textAlign: "right",
        },
        colRemark: {
          flex: 1.8,
          paddingLeft: 6,
          color: "#475569",
        },
        commentsRow: {
          flexDirection: "row",
          gap: 10,
          marginTop: 4,
        },
        commentBox: {
          flex: 1,
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 6,
          padding: 8,
        },
        commentTitle: {
          fontSize: 8.5,
          fontWeight: "bold",
          marginBottom: 3,
          color: "#1e293b",
        },
        commentText: {
          fontSize: 8,
          color: "#475569",
          lineHeight: 1.35,
        },
        cbeBlock: {
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 6,
          overflow: "hidden",
          marginBottom: 10,
        },
        cbeBlockHeader: {
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#f1f5f9",
          borderBottomWidth: 1,
          borderBottomColor: "#e2e8f0",
          paddingVertical: 6,
          paddingHorizontal: 8,
        },
        cbeBlockTitle: {
          fontSize: 9.5,
          fontWeight: "bold",
          color: "#0f172a",
        },
        cbeBlockMeta: {
          fontSize: 7.5,
          color: "#475569",
        },
        cbeStrandCol: {
          flex: 1.3,
          paddingRight: 6,
        },
        cbeLevelCol: {
          width: 48,
          fontWeight: "bold",
        },
        cbeRemarkCol: {
          flex: 1.7,
          color: "#475569",
        },
        emptyPageText: {
          textAlign: "center",
          color: "#64748b",
          marginTop: 24,
        },
      });

      const mode = selectedTemplate.obe.assessmentMode;
      const showCa =
        mode === "all_no_exam" ||
        mode === "all_with_exam" ||
        mode === "ca_and_exam";
      const showTest = mode === "all_no_exam" || mode === "all_with_exam";
      const showExam =
        mode === "all_with_exam" ||
        mode === "ca_and_exam" ||
        mode === "exam_only";

      const pages: React.ReactNode[] = [];

      if (selectedTemplate.curriculum === "OBE") {
        reports.forEach((report) => {
          const avgFinal =
            report.obeSubjects.length > 0
              ? (
                  report.obeSubjects.reduce(
                    (sum, s) => sum + getObeFinalMark(s, mode),
                    0,
                  ) / report.obeSubjects.length
                ).toFixed(1)
              : "-";

          pages.push(
            <Page
              key={`pdf-obe-${report.learner.id}`}
              size="A4"
              orientation="portrait"
              style={pdfStyles.page}
            >
              <View style={pdfStyles.headerBanner}>
                <View>
                  <Text style={pdfStyles.headerEyebrow}>
                    OBE Academic Report Card
                  </Text>
                  <Text style={pdfStyles.schoolTitle}>{SCHOOL_NAME}</Text>
                </View>
                <View style={pdfStyles.headerRight}>
                  <Text>{report.term}</Text>
                  <Text style={pdfStyles.headerSub}>
                    Adm: {report.learner.admissionNo}
                  </Text>
                </View>
              </View>

              <View style={pdfStyles.metaGrid}>
                <View style={pdfStyles.metaItem}>
                  <Text style={pdfStyles.metaLabel}>Learner Name</Text>
                  <Text style={pdfStyles.metaValue}>
                    {formatLearnerName(report.learner)}
                  </Text>
                </View>
                <View style={pdfStyles.metaItem}>
                  <Text style={pdfStyles.metaLabel}>Class &amp; Stream</Text>
                  <Text style={pdfStyles.metaValue}>
                    {report.learner.className} • {report.learner.streamName}
                  </Text>
                </View>
                <View style={pdfStyles.metaItem}>
                  <Text style={pdfStyles.metaLabel}>Overall Average</Text>
                  <Text style={pdfStyles.metaValue}>{avgFinal}%</Text>
                </View>
                {selectedTemplate.obe.showDaysAbsent && (
                  <View style={pdfStyles.metaItem}>
                    <Text style={pdfStyles.metaLabel}>Days Absent</Text>
                    <Text style={pdfStyles.metaValue}>
                      {report.learner.daysAbsent}
                    </Text>
                  </View>
                )}
              </View>

              <View style={pdfStyles.table}>
                <View style={pdfStyles.tableHeaderRow}>
                  <Text style={pdfStyles.colSubject}>Subject</Text>
                  {showCa && <Text style={pdfStyles.colNum}>CA 1</Text>}
                  {showCa && <Text style={pdfStyles.colNum}>CA 2</Text>}
                  {showTest && <Text style={pdfStyles.colNum}>Test 1</Text>}
                  {showExam && <Text style={pdfStyles.colNum}>Exam</Text>}
                  <Text style={pdfStyles.colNum}>Final %</Text>
                  {selectedTemplate.obe.showPositionInSubject && (
                    <Text style={pdfStyles.colNum}>Pos</Text>
                  )}
                  {selectedTemplate.obe.showClassAverage && (
                    <Text style={pdfStyles.colNum}>Class Avg</Text>
                  )}
                  <Text style={pdfStyles.colRemark}>Remarks</Text>
                </View>

                {report.obeSubjects.map((sub, idx) => {
                  const finalMark = getObeFinalMark(sub, mode);
                  return (
                    <View
                      key={sub.subjectName}
                      wrap={false}
                      style={[
                        pdfStyles.tableRow,
                        idx % 2 === 1 ? pdfStyles.tableRowAlt : {},
                      ]}
                    >
                      <Text style={pdfStyles.colSubject}>
                        {sub.subjectName}
                      </Text>
                      {showCa && (
                        <Text style={pdfStyles.colNum}>{sub.ca1}</Text>
                      )}
                      {showCa && (
                        <Text style={pdfStyles.colNum}>{sub.ca2}</Text>
                      )}
                      {showTest && (
                        <Text style={pdfStyles.colNum}>{sub.test1}</Text>
                      )}
                      {showExam && (
                        <Text style={pdfStyles.colNum}>{sub.exam}</Text>
                      )}
                      <Text style={[pdfStyles.colNum, { fontWeight: "bold" }]}>
                        {finalMark}%
                      </Text>
                      {selectedTemplate.obe.showPositionInSubject && (
                        <Text style={pdfStyles.colNum}>
                          #{sub.positionInSubject}
                        </Text>
                      )}
                      {selectedTemplate.obe.showClassAverage && (
                        <Text style={pdfStyles.colNum}>
                          {sub.classAverage}%
                        </Text>
                      )}
                      <Text style={pdfStyles.colRemark}>
                        {sub.teacherComment}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <View style={pdfStyles.commentsRow} wrap={false}>
                <View style={pdfStyles.commentBox}>
                  <Text style={pdfStyles.commentTitle}>
                    Class Teacher Comment
                  </Text>
                  <Text style={pdfStyles.commentText}>
                    {report.classTeacherComment}
                  </Text>
                </View>
                <View style={pdfStyles.commentBox}>
                  <Text style={pdfStyles.commentTitle}>
                    Principal&apos;s Remark
                  </Text>
                  <Text style={pdfStyles.commentText}>
                    {report.principalComment}
                  </Text>
                </View>
              </View>
            </Page>,
          );
        });
      } else {
        const page1Blocks = selectedTemplate.cbeSubjects.filter(
          (s) => s.page === "page1",
        );
        const page2Blocks = selectedTemplate.cbeSubjects.filter(
          (s) => s.page === "page2",
        );

        reports.forEach((report, idx) => {
          const buildCbePage = (pageNum: 1 | 2, blocks: CbeSubjectBlock[]) => (
            <Page
              key={`pdf-cbe-${report.learner.id}-${idx}-${pageNum}`}
              size="A4"
              orientation="portrait"
              style={pdfStyles.page}
            >
              <View style={pdfStyles.cbeHeaderBanner}>
                <View>
                  <Text style={pdfStyles.cbeEyebrow}>
                    CBE Report Card • Page {pageNum} of 2
                  </Text>
                  <Text style={pdfStyles.schoolTitle}>{SCHOOL_NAME}</Text>
                </View>
                <View style={pdfStyles.headerRight}>
                  <Text>{formatLearnerName(report.learner)}</Text>
                  <Text style={pdfStyles.headerSub}>
                    {report.learner.className} • {report.learner.streamName} •{" "}
                    {report.term}
                  </Text>
                </View>
              </View>

              {blocks.length === 0 ? (
                <Text style={pdfStyles.emptyPageText}>
                  No subjects assigned to Page {pageNum} in this template.
                </Text>
              ) : (
                blocks.map((block) => {
                  const strandRows =
                    report.cbeRatingsBySubject[block.subjectName] ?? [];
                  return (
                    <View
                      key={block.id}
                      style={pdfStyles.cbeBlock}
                      wrap={false}
                    >
                      <View style={pdfStyles.cbeBlockHeader}>
                        <Text style={pdfStyles.cbeBlockTitle}>
                          {block.subjectName}
                        </Text>
                        <Text style={pdfStyles.cbeBlockMeta}>
                          {strandRows.length}{" "}
                          {strandRows.length === 1 ? "Strand" : "Strands"}
                        </Text>
                      </View>
                      <View style={pdfStyles.cbeTableHeaderRow}>
                        <Text style={pdfStyles.cbeStrandCol}>Strand</Text>
                        <Text style={pdfStyles.cbeLevelCol}>Level</Text>
                        <Text style={pdfStyles.cbeRemarkCol}>
                          Competency Observation
                        </Text>
                      </View>
                      {strandRows.map((st) => (
                        <View key={st.strandName} style={pdfStyles.tableRow}>
                          <Text style={pdfStyles.cbeStrandCol}>
                            {st.strandName}
                          </Text>
                          <Text style={pdfStyles.cbeLevelCol}>{st.level}</Text>
                          <Text style={pdfStyles.cbeRemarkCol}>
                            {st.remark}
                          </Text>
                        </View>
                      ))}
                    </View>
                  );
                })
              )}

              {pageNum === 2 && (
                <View style={pdfStyles.commentsRow} wrap={false}>
                  <View style={pdfStyles.commentBox}>
                    <Text style={pdfStyles.commentTitle}>Attendance</Text>
                    <Text style={pdfStyles.commentText}>
                      Days Absent: {report.learner.daysAbsent}
                    </Text>
                  </View>
                  <View style={pdfStyles.commentBox}>
                    <Text style={pdfStyles.commentTitle}>Class Teacher</Text>
                    <Text style={pdfStyles.commentText}>
                      {report.classTeacherComment}
                    </Text>
                  </View>
                  <View style={pdfStyles.commentBox}>
                    <Text style={pdfStyles.commentTitle}>Principal</Text>
                    <Text style={pdfStyles.commentText}>
                      {report.principalComment}
                    </Text>
                  </View>
                </View>
              )}
            </Page>
          );

          pages.push(buildCbePage(1, page1Blocks));
          pages.push(buildCbePage(2, page2Blocks));
        });
      }

      const docElement = (
        <Document title={`${SCHOOL_NAME} Report Cards`}>{pages}</Document>
      );
      const blob = await pdf(docElement).toBlob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      const fileSlug =
        `${selectedTemplate.curriculum}-${selectedTerm}-${scopeMode || "reports"}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
      link.href = url;
      link.download = `report-cards-${fileSlug}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setFeedback(
        `Downloaded PDF with ${pages.length} ${
          pages.length === 1 ? "page" : "pages"
        } (${reports.length} ${reports.length === 1 ? "learner" : "learners"}).`,
      );
    } catch (err) {
      console.error("PDF export failed:", err);
      const detail =
        err instanceof Error ? err.message : "Unknown error during PDF export";
      setFeedback(`PDF export error: ${detail}`);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const fontSizeClass =
    selectedTemplate?.obe.fontSize === "sm"
      ? "text-xs"
      : selectedTemplate?.obe.fontSize === "lg"
        ? "text-base"
        : "text-sm";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8 print:max-w-none print:p-0 print:space-y-0">
      <style jsx global>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          #printable-reports-area {
            display: block !important;
          }
          .print-report-page {
            break-inside: avoid;
            page-break-inside: avoid;
            break-after: page;
            page-break-after: always;
            box-shadow: none !important;
            border-radius: 0 !important;
            max-width: 100% !important;
            margin: 0 !important;
          }
          .print-report-page:last-child {
            break-after: auto;
            page-break-after: auto;
          }
        }
      `}</style>

      {/* Page Header (hidden on print) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Reports &amp; Printing
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Print Report Cards
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a term and report setting template first, then choose class,
            stream, or individual ({LEARNERS.length} learners available • 200 in
            Form 1).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <Badge
              variant={
                feedback.startsWith("PDF export error:")
                  ? "destructive"
                  : "default"
              }
              className="gap-1 max-w-md whitespace-normal text-left"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{feedback}</span>
            </Badge>
          )}
          {reports.length > 0 && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={handleBrowserPrint}
                className="gap-1.5"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="gap-1.5"
              >
                {isDownloadingPdf ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isDownloadingPdf ? "Generating PDF..." : "Download PDF"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Step 1: Term & Report Setting Template (hidden on print) */}
      <Card className="no-print">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-primary" />
            Step 1: Select Term &amp; Report Setting Template
          </CardTitle>
          <CardDescription>
            Choose the academic term and saved OBE or CBE report template first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="reportTermSelect" className="text-sm font-medium">
                Term
              </label>
              <Select
                value={selectedTerm}
                onValueChange={(val) => {
                  if (val) setSelectedTerm(val);
                }}
              >
                <SelectTrigger id="reportTermSelect" className="w-full">
                  <SelectValue placeholder="Choose term..." />
                </SelectTrigger>
                <SelectContent>
                  {TERM_OPTIONS.map((term) => (
                    <SelectItem key={term} value={term}>
                      {term}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reportTemplateSelect"
                className="text-sm font-medium"
              >
                Report Setting Template
              </label>
              <Select
                value={selectedTemplateId}
                onValueChange={(val) => {
                  if (val) setSelectedTemplateId(val);
                }}
              >
                <SelectTrigger id="reportTemplateSelect" className="w-full">
                  <SelectValue placeholder="Choose report template..." />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TEMPLATES.map((tpl) => (
                    <SelectItem key={tpl.id} value={tpl.id}>
                      {tpl.name} ({tpl.curriculum})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Select Class, Stream, or Individual (hidden on print) */}
      {canChooseScope && (
        <Card className="no-print">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-primary" />
              Step 2: Select Scope (Class, Stream, or Individual)
            </CardTitle>
            <CardDescription>
              Pick how you want to filter learners for{" "}
              <span className="font-medium text-foreground">
                {selectedTemplate?.name}
              </span>{" "}
              in{" "}
              <span className="font-medium text-foreground">
                {selectedTerm}
              </span>
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="scopeModeSelect"
                  className="text-sm font-medium"
                >
                  Selection Type
                </label>
                <Select
                  value={scopeMode}
                  onValueChange={(val) => {
                    if (
                      val === "class" ||
                      val === "stream" ||
                      val === "individual"
                    ) {
                      handleScopeModeChange(val);
                    }
                  }}
                >
                  <SelectTrigger id="scopeModeSelect" className="w-full">
                    <SelectValue placeholder="Choose class, stream, or individual..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="class">Class</SelectItem>
                    <SelectItem value="stream">Stream</SelectItem>
                    <SelectItem value="individual">Individual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {scopeMode === "class" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="scopeClassSelect"
                    className="text-sm font-medium"
                  >
                    Select Class
                  </label>
                  <Select
                    value={selectedClass}
                    onValueChange={(val) => {
                      if (val) setSelectedClass(val);
                    }}
                  >
                    <SelectTrigger id="scopeClassSelect" className="w-full">
                      <SelectValue placeholder="Choose class..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CLASS_OPTIONS.map((cls) => (
                        <SelectItem key={cls} value={cls}>
                          {cls}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {scopeMode === "stream" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="scopeStreamSelect"
                    className="text-sm font-medium"
                  >
                    Select Stream
                  </label>
                  <Select
                    value={selectedStream}
                    onValueChange={(val) => {
                      if (val) setSelectedStream(val);
                    }}
                  >
                    <SelectTrigger id="scopeStreamSelect" className="w-full">
                      <SelectValue placeholder="Choose stream..." />
                    </SelectTrigger>
                    <SelectContent>
                      {STREAM_OPTIONS.map((str) => (
                        <SelectItem key={str} value={str}>
                          {str}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {scopeMode === "individual" && (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="individualClassSelect"
                      className="text-sm font-medium"
                    >
                      1. Select Class
                    </label>
                    <Select
                      value={selectedClass}
                      onValueChange={(val) => {
                        if (val) handleIndividualClassChange(val);
                      }}
                    >
                      <SelectTrigger
                        id="individualClassSelect"
                        className="w-full"
                      >
                        <SelectValue placeholder="Choose class..." />
                      </SelectTrigger>
                      <SelectContent>
                        {CLASS_OPTIONS.map((cls) => (
                          <SelectItem key={cls} value={cls}>
                            {cls}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedClass && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="individualStreamSelect"
                        className="text-sm font-medium"
                      >
                        2. Select Stream
                      </label>
                      <Select
                        value={selectedStream}
                        onValueChange={(val) => {
                          if (val) handleIndividualStreamChange(val);
                        }}
                      >
                        <SelectTrigger
                          id="individualStreamSelect"
                          className="w-full"
                        >
                          <SelectValue placeholder="Choose stream..." />
                        </SelectTrigger>
                        <SelectContent>
                          {STREAM_OPTIONS.map((str) => (
                            <SelectItem key={str} value={str}>
                              {str}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {selectedClass && selectedStream && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="individualLearnerSelect"
                        className="text-sm font-medium"
                      >
                        3. Select Learner Name
                      </label>
                      <Select
                        value={selectedLearnerId}
                        onValueChange={(val) => {
                          if (val) setSelectedLearnerId(val);
                        }}
                      >
                        <SelectTrigger
                          id="individualLearnerSelect"
                          className="w-full"
                        >
                          <SelectValue placeholder="Choose learner..." />
                        </SelectTrigger>
                        <SelectContent>
                          {individualLearners.map((lrn) => (
                            <SelectItem key={lrn.id} value={lrn.id}>
                              {formatLearnerName(lrn)} ({lrn.admissionNo})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State Until Ready (hidden on print) */}
      {reports.length === 0 ? (
        <Card className="no-print border-dashed">
          <CardContent className="py-16 text-center space-y-2">
            <Printer className="h-10 w-10 text-muted-foreground/60 mx-auto" />
            <h2 className="text-base font-semibold">
              {!selectedTerm && !selectedTemplate
                ? "Select a term and report setting template"
                : !selectedTerm
                  ? "Select a term to continue"
                  : !selectedTemplate
                    ? "Select a report setting template to continue"
                    : !scopeMode
                      ? "Choose Class, Stream, or Individual"
                      : scopeMode === "individual" && !selectedClass
                        ? "Select a class first"
                        : scopeMode === "individual" && !selectedStream
                          ? "Select a stream next"
                          : scopeMode === "individual" && !selectedLearnerId
                            ? "Select a learner name to view report card"
                            : "Complete your selection to view report cards"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Once selected, all matching report cards will render below and can
              be printed or exported to PDF.
            </p>
          </CardContent>
        </Card>
      ) : (
        selectedTemplate && (
          <section className="space-y-6 print:space-y-0">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <h2 className="text-base font-bold">
                  Generated Report Cards ({reports.length}{" "}
                  {reports.length === 1 ? "Learner" : "Learners"})
                </h2>
                <Badge variant="outline" className="font-mono text-xs">
                  {selectedTemplate.curriculum} •{" "}
                  {selectedTemplate.curriculum === "CBE"
                    ? "2 Pages / Learner"
                    : "1 Page / Learner"}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleBrowserPrint}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Report Cards
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  className="gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Download Report Cards PDF
                </Button>
              </div>
            </div>

            <div
              id="printable-reports-area"
              className="space-y-8 print:space-y-0"
            >
              {selectedTemplate.curriculum === "OBE"
                ? reports.map((report) => {
                    const mode = selectedTemplate.obe.assessmentMode;
                    const accent = selectedTemplate.obe.schoolColor;
                    const avgFinal =
                      report.obeSubjects.length > 0
                        ? (
                            report.obeSubjects.reduce(
                              (sum, s) => sum + getObeFinalMark(s, mode),
                              0,
                            ) / report.obeSubjects.length
                          ).toFixed(1)
                        : "-";

                    return (
                      <article
                        key={report.learner.id}
                        className={`print-report-page mx-auto w-full max-w-4xl rounded-xl border bg-white text-slate-900 shadow-sm overflow-hidden ${fontSizeClass}`}
                      >
                        <div
                          className="px-6 py-4 text-white flex flex-wrap items-center justify-between gap-4"
                          style={{ backgroundColor: accent }}
                        >
                          <div>
                            <p className="text-[11px] font-mono uppercase tracking-wider opacity-90">
                              OBE Academic Report Card
                            </p>
                            <h3 className="text-lg font-extrabold">
                              {SCHOOL_NAME}
                            </h3>
                          </div>
                          <div className="text-right font-mono text-xs">
                            <div className="font-bold">{report.term}</div>
                            <div className="opacity-90">
                              Adm: {report.learner.admissionNo}
                            </div>
                          </div>
                        </div>

                        <div className="p-6 space-y-5">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                            <div>
                              <span className="text-slate-500 block">
                                Learner Name
                              </span>
                              <span className="font-bold text-slate-900">
                                {formatLearnerName(report.learner)}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">
                                Class &amp; Stream
                              </span>
                              <span className="font-semibold text-slate-900">
                                {report.learner.className} •{" "}
                                {report.learner.streamName}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">
                                Overall Average
                              </span>
                              <span className="font-mono font-bold text-slate-900">
                                {avgFinal}%
                              </span>
                            </div>
                            {selectedTemplate.obe.showDaysAbsent && (
                              <div>
                                <span className="text-slate-500 block">
                                  Days Absent
                                </span>
                                <span className="font-mono font-bold text-slate-900">
                                  {report.learner.daysAbsent}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full border-collapse text-left">
                              <thead>
                                <tr
                                  className="text-white text-xs"
                                  style={{ backgroundColor: accent }}
                                >
                                  <th className="py-2.5 px-3 font-semibold">
                                    Subject
                                  </th>
                                  {(mode === "all_no_exam" ||
                                    mode === "all_with_exam" ||
                                    mode === "ca_and_exam") && (
                                    <>
                                      <th className="py-2.5 px-2.5 font-mono text-right">
                                        CA 1
                                      </th>
                                      <th className="py-2.5 px-2.5 font-mono text-right">
                                        CA 2
                                      </th>
                                    </>
                                  )}
                                  {(mode === "all_no_exam" ||
                                    mode === "all_with_exam") && (
                                    <th className="py-2.5 px-2.5 font-mono text-right">
                                      Test 1
                                    </th>
                                  )}
                                  {(mode === "all_with_exam" ||
                                    mode === "ca_and_exam" ||
                                    mode === "exam_only") && (
                                    <th className="py-2.5 px-2.5 font-mono text-right">
                                      Exam
                                    </th>
                                  )}
                                  <th className="py-2.5 px-3 font-mono text-right">
                                    Final %
                                  </th>
                                  {selectedTemplate.obe
                                    .showPositionInSubject && (
                                    <th className="py-2.5 px-2.5 font-mono text-right">
                                      Pos
                                    </th>
                                  )}
                                  {selectedTemplate.obe.showClassAverage && (
                                    <th className="py-2.5 px-2.5 font-mono text-right">
                                      Class Avg
                                    </th>
                                  )}
                                  <th className="py-2.5 px-3">Remarks</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {report.obeSubjects.map((sub) => {
                                  const finalMark = getObeFinalMark(sub, mode);
                                  return (
                                    <tr
                                      key={sub.subjectName}
                                      className="even:bg-slate-50/60"
                                    >
                                      <td className="py-2 px-3 font-semibold">
                                        {sub.subjectName}
                                      </td>
                                      {(mode === "all_no_exam" ||
                                        mode === "all_with_exam" ||
                                        mode === "ca_and_exam") && (
                                        <>
                                          <td className="py-2 px-2.5 font-mono text-right">
                                            {sub.ca1}
                                          </td>
                                          <td className="py-2 px-2.5 font-mono text-right">
                                            {sub.ca2}
                                          </td>
                                        </>
                                      )}
                                      {(mode === "all_no_exam" ||
                                        mode === "all_with_exam") && (
                                        <td className="py-2 px-2.5 font-mono text-right">
                                          {sub.test1}
                                        </td>
                                      )}
                                      {(mode === "all_with_exam" ||
                                        mode === "ca_and_exam" ||
                                        mode === "exam_only") && (
                                        <td className="py-2 px-2.5 font-mono text-right">
                                          {sub.exam}
                                        </td>
                                      )}
                                      <td className="py-2 px-3 font-mono font-bold text-right">
                                        {finalMark}%
                                      </td>
                                      {selectedTemplate.obe
                                        .showPositionInSubject && (
                                        <td className="py-2 px-2.5 font-mono text-right">
                                          #{sub.positionInSubject}
                                        </td>
                                      )}
                                      {selectedTemplate.obe
                                        .showClassAverage && (
                                        <td className="py-2 px-2.5 font-mono text-right">
                                          {sub.classAverage}%
                                        </td>
                                      )}
                                      <td className="py-2 px-3 text-slate-600">
                                        {sub.teacherComment}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs">
                            <div className="rounded-lg border border-slate-200 p-3">
                              <div className="font-bold text-slate-800 mb-1">
                                Class Teacher Comment
                              </div>
                              <p className="text-slate-600">
                                {report.classTeacherComment}
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 p-3">
                              <div className="font-bold text-slate-800 mb-1">
                                Principal&apos;s Remark
                              </div>
                              <p className="text-slate-600">
                                {report.principalComment}
                              </p>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })
                : reports.flatMap((report) => {
                    const page1Blocks = selectedTemplate.cbeSubjects.filter(
                      (s) => s.page === "page1",
                    );
                    const page2Blocks = selectedTemplate.cbeSubjects.filter(
                      (s) => s.page === "page2",
                    );

                    const renderCbePage = (
                      pageNumber: 1 | 2,
                      blocks: CbeSubjectBlock[],
                    ) => (
                      <article
                        key={`${report.learner.id}-p${pageNumber}`}
                        className="print-report-page mx-auto w-full max-w-4xl rounded-xl border bg-white text-slate-900 shadow-sm overflow-hidden"
                      >
                        <div className="bg-slate-900 px-6 py-3.5 text-white flex items-center justify-between gap-4">
                          <div>
                            <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                              CBE Report Card • Page {pageNumber} of 2
                            </p>
                            <h3 className="text-base font-extrabold">
                              {SCHOOL_NAME}
                            </h3>
                          </div>
                          <div className="text-right font-mono text-xs">
                            <div>{formatLearnerName(report.learner)}</div>
                            <div className="text-slate-300">
                              {report.learner.className} •{" "}
                              {report.learner.streamName} • {report.term}
                            </div>
                          </div>
                        </div>

                        <div className="p-6 space-y-4">
                          {blocks.length === 0 ? (
                            <p className="text-sm text-slate-500 py-8 text-center">
                              No subjects assigned to Page {pageNumber} in this
                              template.
                            </p>
                          ) : (
                            blocks.map((block) => {
                              const strandRows =
                                report.cbeRatingsBySubject[block.subjectName] ??
                                [];
                              return (
                                <div
                                  key={block.id}
                                  className="rounded-lg border border-slate-200 overflow-hidden"
                                >
                                  <div className="bg-slate-100 px-4 py-2 flex items-center justify-between border-b border-slate-200">
                                    <span className="font-bold text-sm">
                                      {block.subjectName}
                                    </span>
                                    <span className="font-mono text-xs text-slate-600">
                                      {strandRows.length}{" "}
                                      {strandRows.length === 1
                                        ? "Strand"
                                        : "Strands"}
                                    </span>
                                  </div>
                                  <table className="w-full border-collapse text-left text-xs">
                                    <thead>
                                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                                        <th className="py-2 px-3 font-semibold">
                                          Strand
                                        </th>
                                        <th className="py-2 px-3 font-semibold w-24">
                                          Level
                                        </th>
                                        <th className="py-2 px-3 font-semibold">
                                          Competency Observation
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                      {strandRows.map((st) => (
                                        <tr key={st.strandName}>
                                          <td className="py-2 px-3 font-medium">
                                            {st.strandName}
                                          </td>
                                          <td className="py-2 px-3 font-mono font-bold">
                                            {st.level}
                                          </td>
                                          <td className="py-2 px-3 text-slate-600">
                                            {st.remark}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              );
                            })
                          )}

                          {pageNumber === 2 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                              <div className="rounded-lg border border-slate-200 p-3">
                                <span className="font-bold block mb-1">
                                  Attendance
                                </span>
                                <span className="font-mono">
                                  Days Absent: {report.learner.daysAbsent}
                                </span>
                              </div>
                              <div className="rounded-lg border border-slate-200 p-3">
                                <span className="font-bold block mb-1">
                                  Class Teacher
                                </span>
                                <span className="text-slate-600">
                                  {report.classTeacherComment}
                                </span>
                              </div>
                              <div className="rounded-lg border border-slate-200 p-3">
                                <span className="font-bold block mb-1">
                                  Principal
                                </span>
                                <span className="text-slate-600">
                                  {report.principalComment}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </article>
                    );

                    return [
                      renderCbePage(1, page1Blocks),
                      renderCbePage(2, page2Blocks),
                    ];
                  })}
            </div>
          </section>
        )
      )}
    </main>
  );
}
