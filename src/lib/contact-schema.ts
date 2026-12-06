import { z } from "zod";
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

const singleLine = (limit: number) => z.string().trim().max(limit).regex(/^[^\p{Cc}\p{Zl}\p{Zp}]*$/u, "Use a single line of text.");
const enquiry = z.object({
  name: singleLine(100).min(2, "Enter your full name."),
  email: z.string().trim().max(254).pipe(z.email({ error: "Enter a valid email address." })),
  company: singleLine(120).optional(),
  country: singleLine(100).optional(),
  service: z.string().refine((key) => services.some(([id]) => id === key), "Choose a service."),
  budget: singleLine(80).optional(),
  currency: z.enum(currencies).or(z.literal("")).optional(),
  timeline: z.enum(timelines).or(z.literal("")).optional(),
  description: z.string().trim().min(20, "Describe your project in at least 20 characters.").max(4000)
    .refine((value) => !/[^\P{Cc}\r\n\t]/u.test(value), "Remove unsupported control characters."),
  consent: z.boolean().refine(Boolean, "Consent is required to submit an enquiry."),
  website: z.literal("").optional(),
});

function validateBudget(value: z.infer<typeof enquiry>, ctx: z.RefinementCtx) {
  if (value.budget && !budgetsFor(value.currency || "INR").includes(value.budget)) {
    ctx.addIssue({ code: "custom", path: ["budget"], message: "Choose a budget range for the selected currency." });
  }
}

export const contactFields = enquiry.superRefine(validateBudget);
export const contactSubmission = enquiry.extend({ token: z.string().min(1).max(2048) }).strict().superRefine(validateBudget);
export type ContactFields = z.infer<typeof contactFields>;
