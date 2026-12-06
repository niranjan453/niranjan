import { personal } from "@/data/personal";
import { services } from "@/data/services";
import type { ContactFields } from "./contact-schema";

const escaped: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => escaped[character]);

function template(title: string, body: string) {
  return '<!doctype html><html lang="en"><body style="margin:0;padding:20px;background:#f4f4f5;color:#18181b;font:16px/1.55 Arial,sans-serif">'
    + '<div style="max-width:620px;margin:auto;background:#fff;padding:24px;border:1px solid #e4e4e7">'
    + '<div style="color:#4f46e5;font-size:24px;font-weight:bold">' + personal.brand + '</div><h1 style="font-size:24px">'
    + escapeHtml(title) + '</h1>' + body + '</div></body></html>';
}

export function renderEmails(data: ContactFields, reference: string, timestamp: string) {
  const fields = [
    ["Reference", reference], ["Submitted", timestamp], ["Name", data.name], ["Email", data.email],
    ["Company", data.company], ["Country", data.country], ["Service", services.find(([key]) => key === data.service)?.[1]],
    ["Budget", data.budget], ["Currency", data.currency || (data.budget ? "INR" : "")], ["Timeline", data.timeline], ["Description", data.description],
  ] as const;
  const subject = "New Project Enquiry — " + data.name;
  const rows = fields.map(([label, value]) => label + ": " + (value || "—"));
  const ackSubject = "Thank You for Your Project Enquiry";
  const acknowledgement = [
    "Hi " + data.name + ",",
    "Thank you for reaching out and sharing your project requirements.",
    "I have received your enquiry and will review your objectives, technical requirements and expected timeline.",
    "I look forward to discussing your project and exploring how we can work together.",
    "Reference: " + reference,
    "Best regards,\n" + personal.name + "\n" + personal.title,
  ];
  return {
    owner: { subject, text: rows.join("\n"), html: template(subject, fields.map(([label, value]) =>
      '<p><strong>' + label + '</strong><br>' + escapeHtml(value || "—").replace(/\r?\n/g, "<br>") + '</p>').join("")) },
    client: { subject: ackSubject, text: acknowledgement.join("\n\n"), html: template(ackSubject,
      acknowledgement.map((line) => "<p>" + escapeHtml(line).replace(/\n/g, "<br>") + "</p>").join("")) },
  };
}
