import { z } from "zod";

export const registerSchoolSchema = z.object({
  schoolName: z
    .string()
    .trim()
    .min(2, "School name must be at least 2 characters.")
    .max(150, "School name is too long."),
  region: z
    .enum(["hhohho", "manzini", "shiselweni", "lubombo"])
    .default("hhohho"),
  schoolType: z.enum(["primary", "secondary", "high"]).default("high"),
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a valid school or admin phone number.")
    .optional()
    .or(z.literal("")),
  headteacherName: z.string().trim().optional().or(z.literal("")),
  focalTeacherFullName: z
    .string()
    .trim()
    .min(2, "Focal teacher full name is required.")
    .max(120, "Full name is too long."),
  focalTeacherEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid focal teacher email address."),
  focalTeacherPhone: z
    .string()
    .trim()
    .min(6, "Please enter a valid focal teacher phone number.")
    .optional()
    .or(z.literal("")),
});

export type RegisterSchoolInput = z.infer<typeof registerSchoolSchema>;

export type RegisterSchoolState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof RegisterSchoolInput, string>>;
  submitted?: boolean;
  schoolId?: string;
  focalTeacherFullName?: string;
  focalTeacherEmail?: string;
};
