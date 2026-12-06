import { z } from "zod";
import { resumePreferences } from "@/data/resumes";
import { services } from "@/data/services";

export const currencies = ["INR", "USD", "EUR", "GBP", "Other"] as const;
export const timelines = ["Within one week", "Two to four weeks", "One to three months", "Three months or more", "Flexible", "To be discussed"] as const;
const genericBudgets = ["Custom budget", "To be discussed"];
const budgetRanges = {
  INR: ["Below ₹25,000", "₹25,000–₹50,000", "₹50,000–₹1,00,000", "₹1,00,000–₹5,00,000", "Above ₹5,00,000"],
  USD: ["Below US$500", "US$500–US$1,000", "US$1,000–US$2,500", "US$2,500–US$5,000", "Above US$5,000"],
  EUR: ["Below €500", "€500–€1,000", "€1,000–€2,500", "€2,500–€5,000", "Above €5,000"],
  GBP: ["Below £500", "£500–£1,000", "£1,000–£2,500", "£2,500–£5,000", "Above £5,000"],
  Other: [],
};

export function budgetsFor(currency: string) {
  return [...(Object.hasOwn(budgetRanges, currency) ? budgetRanges[currency as keyof typeof budgetRanges] : budgetRanges.INR), ...genericBudgets];
}

export const purposes = [
  ["freelance", "Freelance Project"],
  ["full-time", "Full-Time Job Opportunity"],
  ["internship", "Internship Opportunity"],
  ["ai-ml", "AI/ML Opportunity"],
  ["full-stack", "Full Stack Development Opportunity"],
  ["collaboration", "Technical Collaboration"],
  ["business", "Business Enquiry"],
  ["resume", "Resume Request"],
  ["general", "General Enquiry"],
] as const;

export function isProjectPurpose(purpose: string) {
  return purpose === "freelance" || purpose === "business";
}

const singleLine = (limit: number) => z.string().trim().max(limit).regex(/^[^\p{Cc}\p{Zl}\p{Zp}]*$/u, "Use a single line of text.");
const contactIdentity = {
  name: singleLine(100).min(2, "Enter your full name."),
  email: z.string().trim().max(254).pipe(z.email({ error: "Enter a valid email address." })),
  consent: z.boolean().refine(Boolean, "Consent is required."),
  website: z.literal("").optional(),
};
const token = z.string().min(1).max(2048);
const resume = z.enum(resumePreferences, { error: "Choose a resume." });
const enquiry = z.object({
  ...contactIdentity,
  phone: singleLine(32).refine((value) => !value || (/^\+?[\d(). -]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ""))), "Enter a valid phone number.").optional(),
  company: singleLine(120).optional(),
  country: singleLine(100).optional(),
  purpose: z.string().refine((value) => purposes.some(([key]) => key === value), "Choose a purpose of contact."),
  service: z.string().refine((key) => !key || services.some(([id]) => id === key), "Choose a valid service.").optional(),
  budget: singleLine(80).optional(),
  currency: z.enum(currencies).or(z.literal("")).optional(),
  timeline: z.enum(timelines).or(z.literal("")).optional(),
  subject: singleLine(140).min(2, "Enter a subject."),
  description: z.string().trim().min(10, "Enter at least 10 characters.").max(4000)
    .refine((value) => !/[^\P{Cc}\r\n\t]/u.test(value), "Remove unsupported control characters."),
  resume: resume.or(z.literal("")).optional(),
});

function validateEnquiry(value: z.infer<typeof enquiry>, ctx: z.RefinementCtx) {
  if (value.purpose === "freelance" && !value.service) {
    ctx.addIssue({ code: "custom", path: ["service"], message: "Choose the service you need." });
  }
  if (!isProjectPurpose(value.purpose)) {
    for (const field of ["service", "budget", "currency", "timeline"] as const) {
      if (value[field]) ctx.addIssue({ code: "custom", path: [field], message: "This field applies to project enquiries." });
    }
  }
  if (value.budget && !budgetsFor(value.currency || "INR").includes(value.budget)) {
    ctx.addIssue({ code: "custom", path: ["budget"], message: "Choose a budget range for the selected currency." });
  }
}

export const contactFields = enquiry.superRefine(validateEnquiry);
export const contactSubmission = enquiry.extend({ token }).strict().superRefine(validateEnquiry);
export const resumeFields = z.object({ ...contactIdentity, resume });
export const resumeSubmission = resumeFields.extend({ token }).strict();
export type ContactFields = z.infer<typeof contactFields>;
export type ResumeFields = z.infer<typeof resumeFields>;
