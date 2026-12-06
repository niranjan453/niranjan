import { open } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { resumes, type ResumePreference } from "@/data/resumes";

const maxPdfBytes = 8 * 1024 * 1024;
type Resume = (typeof resumes)[number];

async function readPdf(resume: Resume) {
  const path = join(process.cwd(), "public", "resumes", resume.filename);
  const file = await open(path, "r").catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  if (!file) return null;
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > maxPdfBytes || stat.size < 8) return null;
    const buffer = Buffer.alloc(stat.size);
    const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
    return bytesRead === stat.size && buffer.subarray(0, 5).toString("ascii") === "%PDF-" ? buffer : null;
  } finally {
    await file.close();
  }
}

export async function availableResumes() {
  const availability = await Promise.all(resumes.map(readPdf));
  return resumes.filter((_, index) => availability[index] !== null);
}

export async function resumeAttachments(preference: ResumePreference) {
  const selected = resumes.filter(({ id }) => preference === "both" || preference === id);
  const buffers = await Promise.all(selected.map(readPdf));
  const hash = createHash("sha256");
  const files = [];
  for (const [index, resume] of selected.entries()) {
    const buffer = buffers[index];
    if (!buffer) return null;
    hash.update(resume.filename).update(buffer);
    files.push({ filename: resume.filename, content: buffer, contentType: "application/pdf" });
  }
  return { version: hash.digest("hex"), files };
}
