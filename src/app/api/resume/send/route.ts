import { resumeSubmission } from "@/lib/contact-schema";
import { dispatchResume } from "@/lib/contact-backend";
import { handleSubmission } from "@/lib/submission";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return handleSubmission(req, resumeSubmission, "resume", (config, data) => dispatchResume(config, data));
}
