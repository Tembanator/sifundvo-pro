"use client";

import React, { useEffect, useState, useTransition } from "react";
import {
  Building2,
  CalendarCheck,
  Upload,
  Stamp,
  PenTool,
  Save,
  CheckCircle2,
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
import { updateSchoolCurrentAcademicYearAction } from "@/app/actions/schools";

type AssetUploadState = {
  file: File | null;
  previewUrl: string | null;
};

type SchoolSettingsPageProps = {
  initialCurrentAcademicYear: string;
  academicYearOptions?: string[];
};

const DEFAULT_ACADEMIC_YEARS = ["2025", "2026", "2027", "2028", "2029"];

export default function SchoolSettingsPage({
  initialCurrentAcademicYear,
  academicYearOptions = DEFAULT_ACADEMIC_YEARS,
}: SchoolSettingsPageProps) {
  const [savedNotice, setSavedNotice] = useState(false);

  // Separate state & save flow for Current Academic Year (initialized from DB)
  const [currentAcademicYear, setCurrentAcademicYear] = useState(
    initialCurrentAcademicYear,
  );
  const [yearSavedNotice, setYearSavedNotice] = useState<string | null>(null);
  const [yearError, setYearError] = useState<string | null>(null);
  const [isSavingYear, startYearTransition] = useTransition();

  // School Identity
  const [schoolName, setSchoolName] = useState("Mater Dolorosa High School");
  const [region, setRegion] = useState("Hhohho");
  const [schoolType, setSchoolType] = useState("high");
  const [phone, setPhone] = useState("+268 2404 0000");
  const [email, setEmail] = useState("info@mds.ac.sz");
  const [postalAddress, setPostalAddress] = useState(
    "P.O. Box 62, Mbabane, H100",
  );
  const [motto, setMotto] = useState("");
  const [headteacherName, setHeadteacherName] = useState("");

  // Asset Uploads
  const [letterhead, setLetterhead] = useState<AssetUploadState>({
    file: null,
    previewUrl: null,
  });
  const [schoolStamp, setSchoolStamp] = useState<AssetUploadState>({
    file: null,
    previewUrl: null,
  });
  const [headteacherSignature, setHeadteacherSignature] =
    useState<AssetUploadState>({
      file: null,
      previewUrl: null,
    });

  useEffect(() => {
    setCurrentAcademicYear(initialCurrentAcademicYear);
  }, [initialCurrentAcademicYear]);

  useEffect(() => {
    return () => {
      if (letterhead.previewUrl) URL.revokeObjectURL(letterhead.previewUrl);
      if (schoolStamp.previewUrl) URL.revokeObjectURL(schoolStamp.previewUrl);
      if (headteacherSignature.previewUrl) {
        URL.revokeObjectURL(headteacherSignature.previewUrl);
      }
    };
  }, [
    letterhead.previewUrl,
    schoolStamp.previewUrl,
    headteacherSignature.previewUrl,
  ]);

  const handleAssetChange = (
    setter: React.Dispatch<React.SetStateAction<AssetUploadState>>,
    currentPreview: string | null,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFile = e.target.files?.[0] ?? null;
    if (!selectedFile) return;

    if (currentPreview) {
      URL.revokeObjectURL(currentPreview);
    }

    setter({
      file: selectedFile,
      previewUrl: URL.createObjectURL(selectedFile),
    });
  };

  const clearAsset = (
    setter: React.Dispatch<React.SetStateAction<AssetUploadState>>,
    currentPreview: string | null,
  ) => {
    if (currentPreview) {
      URL.revokeObjectURL(currentPreview);
    }
    setter({ file: null, previewUrl: null });
  };

  const handleSaveAcademicYear = () => {
    setYearError(null);
    setYearSavedNotice(null);

    startYearTransition(async () => {
      const result =
        await updateSchoolCurrentAcademicYearAction(currentAcademicYear);
      if (!result.ok) {
        setYearError(result.error ?? "Failed to update academic year.");
        return;
      }
      const nextYear = result.academicYear ?? currentAcademicYear;
      setCurrentAcademicYear(nextYear);
      setYearSavedNotice(`Current academic year set to ${nextYear}.`);
      window.setTimeout(() => {
        setYearSavedNotice(null);
      }, 3500);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Ready for Zod validation + multipart/form-data upload or Server Action
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  //   const yearChoices = academicYearOptions.includes(currentAcademicYear)
  //     ? academicYearOptions
  //     : [currentAcademicYear, ...academicYearOptions];

  const yearChoices = Array.from(
    new Set(
      [currentAcademicYear, ...academicYearOptions]
        .map((yr) => yr)
        .filter(Boolean),
    ),
  );

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            School &amp; Rules
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            School Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage school identity, current academic year, and official report
            card assets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedNotice && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Settings Saved
            </Badge>
          )}
          <Badge variant="outline" className="font-mono text-xs">
            Current Year: {currentAcademicYear}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs">
            Focal Teacher
          </Badge>
        </div>
      </div>

      {/* Standalone Section: Current Academic Year (outside the main form) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarCheck className="h-4 w-4 text-primary" />
            Current Academic Year
          </CardTitle>
          <CardDescription>
            Controls which academic year is active across terms and reporting.
            Saved independently from school identity and assets.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="w-full sm:max-w-xs space-y-1.5">
            <label
              htmlFor="currentAcademicYear"
              className="text-sm font-medium"
            >
              Active Academic Year
            </label>
            <Select
              value={currentAcademicYear}
              onValueChange={(value) => {
                if (value) {
                  setCurrentAcademicYear(value);
                  setYearError(null);
                }
              }}
            >
              <SelectTrigger id="currentAcademicYear" className="w-full">
                <SelectValue placeholder="Select academic year" />
              </SelectTrigger>
              <SelectContent>
                {yearChoices.map((yr) => (
                  <SelectItem key={yr} value={yr}>
                    {yr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {yearError && (
              <p className="text-xs font-medium text-destructive">
                {yearError}
              </p>
            )}
            {yearSavedNotice && (
              <p className="text-xs font-medium text-primary">
                {yearSavedNotice}
              </p>
            )}
          </div>

          <Button
            type="button"
            disabled={isSavingYear}
            onClick={handleSaveAcademicYear}
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            {isSavingYear ? "Updating Year..." : "Save Academic Year"}
          </Button>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. School Identity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-primary" />
              School Identity
            </CardTitle>
            <CardDescription>
              Core details and leadership name displayed on learner report
              cards.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="schoolName" className="text-sm font-medium">
                School Name
              </label>
              <Input
                id="schoolName"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="region" className="text-sm font-medium">
                Region
              </label>
              <Select
                value={region}
                onValueChange={(value) => {
                  if (value) setRegion(value);
                }}
              >
                <SelectTrigger id="region" className="w-full">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hhohho">Hhohho</SelectItem>
                  <SelectItem value="Manzini">Manzini</SelectItem>
                  <SelectItem value="Lubombo">Lubombo</SelectItem>
                  <SelectItem value="Shiselweni">Shiselweni</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="schoolType" className="text-sm font-medium">
                School Level
              </label>
              <Select
                value={schoolType}
                onValueChange={(value) => {
                  if (value) setSchoolType(value);
                }}
              >
                <SelectTrigger id="schoolType" className="w-full">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary School</SelectItem>
                  <SelectItem value="high">High School</SelectItem>
                  <SelectItem value="combined">Combined School</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-sm font-medium">
                Telephone
              </label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                School Email
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="postalAddress" className="text-sm font-medium">
                Postal Address
              </label>
              <Input
                id="postalAddress"
                value={postalAddress}
                onChange={(e) => setPostalAddress(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="motto" className="text-sm font-medium">
                School Motto
              </label>
              <Input
                id="motto"
                placeholder="Enter school motto"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="headteacherName" className="text-sm font-medium">
                Headteacher / Principal Name
              </label>
              <Input
                id="headteacherName"
                placeholder="Full name of headteacher"
                value={headteacherName}
                onChange={(e) => setHeadteacherName(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 2. Upload School Letterhead */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-4 w-4 text-primary" />
              Upload School Letterhead
            </CardTitle>
            <CardDescription>
              Banner or header graphic placed at the top of printed report cards
              (PNG, JPG, or WebP).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-dashed border-border bg-background p-4">
              <div className="space-y-1">
                <label
                  htmlFor="letterheadUpload"
                  className="text-sm font-medium block"
                >
                  Letterhead Image
                </label>
                <p className="text-xs text-muted-foreground font-mono">
                  {letterhead.file
                    ? `${letterhead.file.name} (${Math.round(letterhead.file.size / 1024)} KB)`
                    : "No letterhead file selected"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="letterheadUpload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    handleAssetChange(setLetterhead, letterhead.previewUrl, e)
                  }
                  className="max-w-xs cursor-pointer"
                />
                {letterhead.previewUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Remove letterhead"
                    onClick={() =>
                      clearAsset(setLetterhead, letterhead.previewUrl)
                    }
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            </div>

            {letterhead.previewUrl && (
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="mb-2 font-mono text-[11px] uppercase text-muted-foreground">
                  Letterhead Preview
                </p>
                <img
                  src={letterhead.previewUrl}
                  alt="School letterhead preview"
                  className="max-h-32 w-full rounded object-contain bg-background p-2"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* 3. Upload School Stamp & Headteacher Signature */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* School Stamp */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Stamp className="h-4 w-4 text-accent" />
                Upload School Stamp
              </CardTitle>
              <CardDescription>
                Official school stamp image (transparent PNG recommended).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 rounded-lg border border-dashed border-border bg-background p-4">
                <label
                  htmlFor="stampUpload"
                  className="text-sm font-medium block"
                >
                  Stamp File
                </label>
                <Input
                  id="stampUpload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    handleAssetChange(setSchoolStamp, schoolStamp.previewUrl, e)
                  }
                  className="cursor-pointer"
                />
                <p className="text-xs text-muted-foreground font-mono truncate">
                  {schoolStamp.file
                    ? schoolStamp.file.name
                    : "No stamp selected"}
                </p>
              </div>

              {schoolStamp.previewUrl && (
                <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                  <img
                    src={schoolStamp.previewUrl}
                    alt="School stamp preview"
                    className="h-20 w-20 rounded object-contain bg-background p-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      clearAsset(setSchoolStamp, schoolStamp.previewUrl)
                    }
                    className="gap-1.5 text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Headteacher Signature */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PenTool className="h-4 w-4 text-primary" />
                Upload Headteacher Signature
              </CardTitle>
              <CardDescription>
                Signature graphic for report card sign-off (transparent PNG
                recommended).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 rounded-lg border border-dashed border-border bg-background p-4">
                <label
                  htmlFor="signatureUpload"
                  className="text-sm font-medium block"
                >
                  Signature File
                </label>
                <Input
                  id="signatureUpload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    handleAssetChange(
                      setHeadteacherSignature,
                      headteacherSignature.previewUrl,
                      e,
                    )
                  }
                  className="cursor-pointer"
                />
                <p className="text-xs text-muted-foreground font-mono truncate">
                  {headteacherSignature.file
                    ? headteacherSignature.file.name
                    : "No signature selected"}
                </p>
              </div>

              {headteacherSignature.previewUrl && (
                <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                  <img
                    src={headteacherSignature.previewUrl}
                    alt="Headteacher signature preview"
                    className="h-20 w-32 rounded object-contain bg-background p-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      clearAsset(
                        setHeadteacherSignature,
                        headteacherSignature.previewUrl,
                      )
                    }
                    className="gap-1.5 text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="submit" className="gap-2">
            <Save className="h-4 w-4" />
            Save School Settings
          </Button>
        </div>
      </form>
    </main>
  );
}
