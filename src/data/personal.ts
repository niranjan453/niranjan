export const personal = {
  name: "Niranjan Kumar",
  brand: "NK.",
  title: "Full Stack Software Developer",
  location: "Jaipur, Rajasthan, India",
  tagline: "Engineering Intelligent, Scalable Digital Solutions.",
  email: process.env.NEXT_PUBLIC_PROFESSIONAL_EMAIL,
  github: process.env.NEXT_PUBLIC_GITHUB_URL,
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL,
} as const;

export const education = {
  university: "NIMS University",
  degree: "Bachelor of Technology in Computer Science and Engineering",
  batch: "2023–2027",
  graduation: "2027",
} as const;

export const experience = [
  {
    organization: "INFURNUS Logistics",
    role: "Software Developer Intern",
    status: "Current internship",
    project: "infurnus",
    summary: "Contributing to software development for a mobility and logistics platform spanning customer and driver applications, backend services, and administrative workflows.",
    areas: ["Backend and mobile application integration", "Booking, location services and authentication workflows", "Application testing and deployment support"],
  },
  {
    organization: "UdRah Industries",
    role: "Backend Developer Intern",
    status: "Previous internship",
    project: "udrah",
    summary: "Contributed to backend development for an e-commerce and business management platform, supporting commercial application workflows.",
    areas: ["REST APIs and MongoDB-backed workflows", "Authentication and administrative access controls", "Backend integration, testing and debugging"],
  },
] as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
] as const;
