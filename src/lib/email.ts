import { personal } from "@/data/personal";
import { services } from "@/data/services";
import { resumeOptions, type ResumePreference } from "@/data/resumes";
import { purposes, type ContactFields, type ResumeFields } from "./contact-schema";

const escaped: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => escaped[character]);

function template(title: string, body: string) {
  return '<!doctype html><html lang="en"><body style="margin:0;padding:20px;background:#f5f3ee;color:#22231f;font:16px/1.55 Arial,sans-serif">'
    + '<div style="max-width:620px;margin:auto;background:#fbf9f4;padding:24px;border:1px solid #d8d6ce">'
    + '<div style="color:#485744;font-size:24px;font-weight:bold">' + personal.brand + '</div><h1 style="font-size:24px">'
    + escapeHtml(title) + '</h1>' + body + '</div></body></html>';
}

function resumeLabel(preference?: ResumePreference | "") {
  return resumeOptions.find(([key]) => key === preference)?.[1];
}

function notification(subject: string, fields: ReadonlyArray<readonly [string, string | undefined]>) {
  const rows = fields.map(([label, value]) => label + ": " + (value || "—"));
  return { subject, text: rows.join("\n"), html: template(subject, fields.map(([label, value]) =>
    '<p><strong>' + label + '</strong><br>' + escapeHtml(value || "—").replace(/\r?\n/g, "<br>") + '</p>').join("")) };
}

function acknowledge(name: string, reference: string, purpose: "enquiry" | "resume", preference?: ResumePreference | "") {
  const subject = "Thank You for Getting in Touch — " + personal.name;
  const lines = [
    "Hi " + name + ",",
    purpose === "enquiry"
      ? "Thank you for reaching out and sharing your requirements. I have received your enquiry and look forward to reviewing the details and discussing how we can work together."
      : "Thank you for requesting my resume.",
    ...(preference ? ["Attached: " + resumeLabel(preference) + "."] : []),
    "Your enquiry reference is " + reference + ".",
    "You can also contact me directly using the professional contact information below.",
    "Best regards,\n" + personal.name + "\n" + personal.title,
  ];
  const signature = [
    { label: personal.email, href: "mailto:" + personal.email },
    { label: personal.phone, href: "tel:" + personal.phone },
  ];
  return { subject, text: [...lines, signature.map(({ label }) => label).join("\n")].join("\n\n"),
    html: template(subject, lines.map((line) => "<p>" + escapeHtml(line).replace(/\n/g, "<br>") + "</p>").join("")
      + "<p>" + signature.map(({ label, href }) => '<a href="' + escapeHtml(href) + '">' + escapeHtml(label) + "</a>").join("<br>") + "</p>") };
}

export function renderEmails(data: ContactFields, reference: string, timestamp: string) {
  const purpose = purposes.find(([key]) => key === data.purpose)?.[1] || "General Enquiry";
  return {
    owner: notification("New Portfolio Enquiry — " + purpose + " — " + data.name, [
      ["Reference", reference], ["Submitted (UTC)", timestamp], ["Name", data.name], ["Email", data.email],
      ["Phone", data.phone], ["Company", data.company], ["Country", data.country], ["Purpose", purpose],
      ["Service", services.find(([key]) => key === data.service)?.[1]], ["Budget", data.budget],
      ["Currency", data.currency || (data.budget ? "INR" : "")], ["Timeline", data.timeline],
      ["Subject", data.subject], ["Message", data.description], ["Resume requested", resumeLabel(data.resume)],
    ]),
    client: acknowledge(data.name, reference, "enquiry", data.resume),
  };
}

export function renderResumeEmails(data: ResumeFields, reference: string, timestamp: string) {
  return {
    owner: notification("New Portfolio Enquiry — Resume Request — " + data.name, [
      ["Reference", reference], ["Submitted (UTC)", timestamp], ["Name", data.name],
      ["Email", data.email], ["Resume requested", resumeLabel(data.resume)],
    ]),
    client: acknowledge(data.name, reference, "resume", data.resume),
  };
}
