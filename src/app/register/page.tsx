"use client";

import React, { useActionState, useState } from "react";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { registerSchoolAction } from "@/app/actions/schools";
import type { RegisterSchoolState } from "@/lib/validations/schools";

const initialState: RegisterSchoolState = {};

const REGIONS = [
  { label: "Hhohho", value: "hhohho" },
  { label: "Manzini", value: "manzini" },
  { label: "Shiselweni", value: "shiselweni" },
  { label: "Lubombo", value: "lubombo" },
];

const SCHOOL_TYPES = [
  { label: "Primary", value: "primary" },
  { label: "Secondary", value: "secondary" },
  { label: "High", value: "high" },
];

export default function RegisterSchoolPage() {
  const [state, formAction, isPending] = useActionState(
    registerSchoolAction,
    initialState,
  );
  const [resetKey, setResetKey] = useState(0);
  const [schoolName, setSchoolName] = useState("");
  const [region, setRegion] = useState("hhohho");
  const [schoolType, setSchoolType] = useState("high");
  const [focalTeacherFullName, setFocalTeacherFullName] = useState("");
  const [focalTeacherEmail, setFocalTeacherEmail] = useState("");
  const [focalTeacherPhone, setFocalTeacherPhone] = useState("");

  const handleReset = () => {
    setSchoolName("");
    setRegion("hhohho");
    setSchoolType("high");
    setFocalTeacherFullName("");
    setFocalTeacherEmail("");
    setFocalTeacherPhone("");
    setResetKey((previousKey) => previousKey + 1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {state.submitted ? (
          <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center shadow-md space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Clock className="h-6 w-6" />
            </div>
            <span className="inline-block rounded-full bg-accent/15 px-3 py-1 font-mono text-xs font-semibold text-accent">
              Pending Approval
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              Registration Submitted
            </h1>
            <p className="text-sm text-muted-foreground">
              Your school registration is awaiting approval. Once approved,{" "}
              <span className="font-medium text-foreground">
                {state.focalTeacherFullName ||
                  focalTeacherFullName ||
                  "the focal teacher"}
              </span>{" "}
              will receive details at{" "}
              <span className="font-mono text-foreground">
                {state.focalTeacherEmail || focalTeacherEmail || "their email"}
              </span>{" "}
              to manage school settings and assignments.
            </p>
            <div className="pt-2">
              <Button variant="outline" onClick={handleReset}>
                Register Another School
              </Button>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 shadow-md space-y-4">
            <div className="space-y-8">
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-wider text-primary">
                  sifundvo-pro • School Onboarding
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight">
                  Register a School
                </h1>
                <p className="text-sm text-muted-foreground">
                  Submit your school details and assign a focal teacher
                  (administrator) to oversee settings and class assignments.
                </p>
              </div>

              {state.error && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/50 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
                >
                  {state.error}
                </div>
              )}

              <form
                key={resetKey}
                action={formAction}
                className="w-full max-w-xl"
              >
                <input type="hidden" name="region" value={region} />
                <input type="hidden" name="schoolType" value={schoolType} />

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="schoolName">School Name</FieldLabel>
                    <Input
                      id="schoolName"
                      name="schoolName"
                      type="text"
                      placeholder="Enter school name"
                      value={schoolName}
                      onChange={(event) => setSchoolName(event.target.value)}
                      required
                    />
                    {state.fieldErrors?.schoolName && (
                      <p className="text-xs text-destructive">
                        {state.fieldErrors.schoolName}
                      </p>
                    )}
                  </Field>

                  <div className="grid grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="region">Region</FieldLabel>
                      <Select
                        items={REGIONS}
                        value={region}
                        onValueChange={(value) => {
                          if (value) setRegion(value);
                        }}
                      >
                        <SelectTrigger id="region">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {REGIONS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="schoolType">School Type</FieldLabel>
                      <Select
                        items={SCHOOL_TYPES}
                        value={schoolType}
                        onValueChange={(value) => {
                          if (value) setSchoolType(value);
                        }}
                      >
                        <SelectTrigger id="schoolType">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {SCHOOL_TYPES.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <h3 className="text-xl font-bold tracking-tight mt-8">
                    School Administrator (Focal Teacher)
                  </h3>
                  <p className="text-sm text-muted-foreground -mt-4">
                    Oversees all school settings, staff and assignments.
                  </p>

                  <Field>
                    <FieldLabel htmlFor="focalTeacherFullName">
                      Focal Teacher Full Name
                    </FieldLabel>
                    <Input
                      id="focalTeacherFullName"
                      name="focalTeacherFullName"
                      type="text"
                      placeholder="Buhle Zondi"
                      value={focalTeacherFullName}
                      onChange={(event) =>
                        setFocalTeacherFullName(event.target.value)
                      }
                      required
                    />
                    {state.fieldErrors?.focalTeacherFullName && (
                      <p className="text-xs text-destructive">
                        {state.fieldErrors.focalTeacherFullName}
                      </p>
                    )}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="focalTeacherEmail">
                      Focal Teacher Email
                    </FieldLabel>
                    <Input
                      id="focalTeacherEmail"
                      name="focalTeacherEmail"
                      type="email"
                      placeholder="focal.teacher@school.com"
                      value={focalTeacherEmail}
                      onChange={(event) =>
                        setFocalTeacherEmail(event.target.value)
                      }
                      required
                    />
                    <FieldDescription>
                      We&apos;ll never share your email with anyone.
                    </FieldDescription>
                    {state.fieldErrors?.focalTeacherEmail && (
                      <p className="text-xs text-destructive">
                        {state.fieldErrors.focalTeacherEmail}
                      </p>
                    )}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="focalTeacherPhone">
                      Focal Teacher Phone
                    </FieldLabel>
                    <Input
                      id="focalTeacherPhone"
                      name="focalTeacherPhone"
                      type="tel"
                      placeholder="+26871234567"
                      value={focalTeacherPhone}
                      onChange={(event) =>
                        setFocalTeacherPhone(event.target.value)
                      }
                    />
                    {state.fieldErrors?.focalTeacherPhone && (
                      <p className="text-xs text-destructive">
                        {state.fieldErrors.focalTeacherPhone}
                      </p>
                    )}
                  </Field>
                </FieldGroup>

                <Button
                  type="submit"
                  size="lg"
                  className="mt-6 w-full"
                  disabled={isPending}
                >
                  {isPending ? "Submitting..." : "Submit For Approval"}
                </Button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
