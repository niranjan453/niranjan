export const resumes = [
  { id: "ai-ml", title: "AI & Machine Learning Engineer Resume", filename: "niranjan-kumar-ai-ml-resume.pdf",
    description: "For AI engineering, machine learning, computer vision and Python opportunities.",
    domains: ["Machine learning", "Computer vision", "Generative AI", "Python"] },
  { id: "full-stack", title: "Full Stack Software Developer Resume", filename: "niranjan-kumar-full-stack-resume.pdf",
    description: "For full stack, backend and web application engineering opportunities.",
    domains: ["Web applications", "Backend engineering", "APIs", "Databases"] },
] as const;

export const resumePreferences = ["ai-ml", "full-stack", "both"] as const;
export type ResumePreference = (typeof resumePreferences)[number];
export const resumeOptions = [...resumes.map(({ id, title }) => [id, title] as const), ["both", "Both resumes"] as const];
