"use client";

import React, { useState } from "react";
import Link from "next/link";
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
import { Card } from "@/components/ui/card";

export default function RegisterSchoolPage() {
  const [submitted, setSubmitted] = useState(false);

  const [schoolName, setSchoolName] = useState("");
  const [region, setRegion] = useState("");
  const [schoolType, setSchoolType] = useState("");
  const [adminFullName, setAdminFullName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  const regions = [
    { label: "Hhohho", value: "hhohho" },
    { label: "Manzini", value: "manzini" },
    { label: "Shiselweni", value: "shiselweni" },
    { label: "Lubombo", value: "lubombo" },
  ];
  const schoolTypes = [
    { label: "Primary", value: "primary" },
    { label: "Secondary", value: "secondary" },
    { label: "High", value: "high" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Hook up Zod validation + Server Action / API call here
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {submitted ? (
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
                {adminFullName || "the focal teacher"}
              </span>{" "}
              will receive details at{" "}
              <span className="font-mono text-foreground">
                {adminEmail || "their email"}
              </span>{" "}
              to manage school settings and assignments.
            </p>
            <div className="pt-2">
              <Button variant="outline" onClick={() => setSubmitted(false)}>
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

              <form className="w-full max-w-xl">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="schoolName">School Name</FieldLabel>
                    <Input
                      id="schoolName"
                      type="text"
                      placeholder="Enter school name"
                      required
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="region">Region</FieldLabel>
                      <Select items={regions} defaultValue="hhohho">
                        <SelectTrigger id="region">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {regions.map((region) => (
                              <SelectItem
                                key={region.value}
                                value={region.value}
                              >
                                {region.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="schoolType">School Type</FieldLabel>
                      <Select items={schoolTypes} defaultValue="high">
                        <SelectTrigger id="schoolType">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {schoolTypes.map((schoolType) => (
                              <SelectItem
                                key={schoolType.value}
                                value={schoolType.value}
                              >
                                {schoolType.label}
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
                    <FieldLabel htmlFor="form-address">
                      Admin Full Name
                    </FieldLabel>
                    <Input
                      id="form-address"
                      type="text"
                      placeholder="Buhle Zondi"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="form-email">Admin Email</FieldLabel>
                    <Input
                      id="form-email"
                      type="email"
                      placeholder="focal.teacher@school.com"
                    />
                    <FieldDescription>
                      We&apos;ll never share your email with anyone.
                    </FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="form-phone">Admin Phone</FieldLabel>
                    <Input
                      id="form-phone"
                      type="tel"
                      placeholder="+26871234567"
                    />
                  </Field>
                </FieldGroup>
                <Button
                  type="submit"
                  size={"lg"}
                  className="mt-6 w-full"
                  onClick={handleSubmit}
                >
                  Submit For Approval
                </Button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
