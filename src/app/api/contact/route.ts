import { contactSubmission } from "@/lib/contact-schema";
import { dispatchEnquiry } from "@/lib/contact-backend";
import { handleSubmission } from "@/lib/submission";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return handleSubmission(req, contactSubmission, "contact", (config, data) => dispatchEnquiry(config, data));
}
