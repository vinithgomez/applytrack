import { z } from "zod";

/** Parses raw form values into a `profiles` update. */
export const profileSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your name").max(100, "Name is too long"),
    college: z.string().trim().max(150, "College name is too long"),
    graduationYear: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1990 && Number(v) <= 2100),
        "Enter a 4-digit year",
      ),
  })
  .transform((v) => ({
    full_name: v.fullName,
    college: v.college || null,
    graduation_year: v.graduationYear ? Number(v.graduationYear) : null,
  }));

export type ProfileFormValues = z.input<typeof profileSchema>;
