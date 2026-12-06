export type Project = {
  slug: string; name: string; title: string; category: string; status: string; summary: string;
  problem: string; solution: string; role: string; features: string[]; stack: string[]; flow: string[];
  challenge: string; evaluation: string; alt: string; cover?: string; achievement?: string; repository?: string;
};

export const projects: readonly Project[] = [
  {
    slug: "infurnus", cover: "infurnus.webp", name: "INFURNUS", title: "Mobility & Logistics Platform",
    category: "Commercial software", status: "Current internship",
    summary: "Customer, driver and administrative workflows for a connected mobility and logistics platform.",
    problem: "A booking must be coordinated across customers, drivers and operations while location and trip status change.",
    solution: "Customer and driver applications connect to backend services for bookings, location services and administrative operations.",
    role: "Software Developer Intern at INFURNUS Logistics, contributing to the team's mobility and logistics platform.",
    features: ["Customer and driver applications", "Booking and dispatch workflows", "Location services and authentication"],
    stack: ["Flutter", "Node.js", "PostgreSQL", "PostGIS", "Redis", "Firebase", "AWS"],
    flow: ["Customer and driver apps", "Booking and location services", "Data and operations"],
    challenge: "Keeping location updates, booking states and administrative workflows aligned across application boundaries.",
    evaluation: "Public case study scope covers platform context and internship role. Internal test results and operational metrics are confidential.",
    alt: "Illustrative cover for mobility and logistics",
  },
  {
    slug: "udrah", cover: "udrah.webp", name: "UdRah Industries", title: "E-commerce & Business Management",
    category: "Commercial software", status: "Previous internship",
    summary: "Backend workflows for product operations, orders, customer records and administrative access.",
    problem: "Store operations depend on consistent catalogue and order data, with different privileges for different administrative roles.",
    solution: "A backend connects product, customer and order workflows to role-based administration and email communication.",
    role: "Backend Developer Intern at UdRah Industries, contributing to backend development and integration as part of the team.",
    features: ["Product, order and customer management", "Admin and Super Admin workflows", "Automated business communication"],
    stack: ["Node.js", "MongoDB", "React", "REST APIs", "JWT", "RBAC"],
    flow: ["Storefront and admin tools", "Role-aware REST APIs", "Business data and email"],
    challenge: "Maintaining consistent access checks and order data across customer and administrative workflows.",
    evaluation: "Public case study scope covers the platform and internship role. Internal implementation and business metrics are confidential.",
    alt: "Illustrative cover for e-commerce and business management",
  },
  {
    slug: "spring-bridge-ai", cover: "signbridge-ai.webp", name: "Spring Bridge.ai", title: "Sign Language Communication",
    category: "Computer vision · Accessibility", status: "Portfolio preview",
    summary: "A computer vision project exploring how gesture recognition can support sign language communication.",
    problem: "Communication tools often provide limited support for signed input.",
    solution: "The design uses hand landmark detection and gesture processing to support sign-to-text, text-to-speech and speech-to-sign workflows. Model integration is in development.",
    role: "Designed the sign recognition system and bidirectional communication workflows.",
    features: ["Hand tracking", "Gesture interpretation", "Text and speech output concepts"],
    stack: ["Python", "OpenCV", "MediaPipe", "FastAPI"],
    flow: ["Camera input", "Hand landmarks and gesture model", "Communication interface"],
    challenge: "Gesture recognition must account for motion, occlusion, lighting and variations between signers.",
    evaluation: "Implementation details and recognition results are pending verification.",
    alt: "Illustrative cover for gesture recognition and computer vision",
  },
  {
    slug: "appti-core", cover: "apticore.webp", name: "AppTi Core", title: "AI-Powered Career Coaching Platform",
    category: "AI · Career technology", status: "Independent project",
    summary: "A career coaching platform with resume scoring, skill-gap analysis, learning roadmaps and mock interviews.",
    problem: "Job seekers need feedback on their resumes and a practical plan for building skills and preparing for interviews.",
    solution: "The platform brings resume feedback, skill recommendations and interview practice into one career coaching workflow.",
    role: "Developed the AI career services and REST APIs, and optimized data retrieval with MongoDB indexing.",
    features: ["ATS resume scoring", "Skill-gap analysis", "Personalized learning roadmaps", "Mock interview evaluation"],
    stack: ["React", "Next.js", "Node.js", "Express", "MongoDB", "AI APIs"],
    flow: ["Career profile", "Coaching and evaluation services", "Personalized feedback"],
    challenge: "Keeping data retrieval responsive when a single coaching session uses several services.",
    evaluation: "The project was tested with beta users and profiled for API response times and database retrieval latency.",
    alt: "Illustrative cover for AI-powered career coaching",
  },
  {
    slug: "air-route", cover: "airroute.webp", name: "Air Route", title: "Air Quality Aware Route Optimization",
    category: "Geospatial · Environmental intelligence", status: "Hackathon project",
    achievement: "First prize at the Hackathon on Climate & Wellbeing, August 23–24, 2026.",
    summary: "A routing project that considers air quality alongside traditional navigation criteria.",
    problem: "Conventional route comparisons tend to prioritize travel time and distance, leaving pollution exposure out of the decision.",
    solution: "The project explores comparing route geometry against air quality observations to explain environmental trade-offs.",
    role: "Integrated real-time air-quality data at route waypoints and designed REST APIs for comparing route conditions.",
    features: ["Air quality overlays", "Alternative route comparison", "Pollution exposure analysis"],
    stack: ["React", "Next.js", "Node.js", "React Native", "Expo", "AQI APIs"],
    flow: ["Route options and AQI inputs", "Geospatial comparison", "Map and route trade-offs"],
    challenge: "Air quality measurements vary across time and space, so route comparisons depend on coverage and data freshness.",
    evaluation: "Route comparisons evaluated average, peak and minimum AQI across sampled waypoints.",
    alt: "Illustrative cover for air quality mapping and routing",
  },
  {
    slug: "resume-analyzer", name: "Resume Analyzer", title: "Resume Analysis",
    category: "Career technology", status: "Independent project",
    summary: "A standalone project focused on resume analysis.",
    problem: "", solution: "", role: "", features: [], stack: [], flow: [],
    challenge: "", evaluation: "", alt: "",
  },
];

export const archivedProject: Project = {
    slug: "documind-ai", cover: "documind-ai.webp", name: "DocuMind AI", title: "Document Intelligence & RAG",
    category: "Generative AI · Document intelligence", status: "Future project idea",
    summary: "A proposed document assistant for contextual questions, semantic retrieval and source citations.",
    problem: "Finding the right information in long documents takes time, especially when an answer draws on several passages.",
    solution: "The proposed retrieval-augmented workflow will index documents, retrieve relevant passages and cite the underlying sources in responses.",
    role: "Proposed independent generative AI project.",
    features: ["Document ingestion", "Semantic search and question answering", "Summarization and source citations"],
    stack: ["Next.js", "Python", "FastAPI", "Embeddings", "Vector search", "RAG"],
    flow: ["Document ingestion", "Embedding and retrieval", "Answers with citations"],
    challenge: "Retrieval quality and traceable citations must hold up when the relevant passages span pages or formats.",
    evaluation: "Implementation, end-to-end evaluation and public repository publication are pending.",
    alt: "Illustrative cover for document retrieval and analysis",
  };

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug) || (slug === archivedProject.slug ? archivedProject : undefined);
}
