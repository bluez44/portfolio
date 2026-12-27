import type { StickerName } from "./stickers";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface TourProject {
  id: "tracknest" | "handfight" | "rong" | "spendlens" | "expatcare" | "carrot";
  title: string;
  /** Shorter wording for the giant name that slides behind the laptop. */
  banner?: string;
  background: string;
  ink: string;
  description: string;
  note?: string;
  links: ProjectLink[];
}

export const RESUME_HREF = "/vo-le-quang-vinh-resume.pdf";
export const EMAIL = "vlqvinh444@gmail.com";
export const GITHUB_HREF = "https://github.com/bluez44";
export const LINKEDIN_HREF = "https://www.linkedin.com/in/vinh-quang-485331286";

export const tourProjects: TourProject[] = [
  {
    id: "tracknest",
    title: "TrackNest",
    background: "#8ae6dc",
    ink: "#062f33",
    description:
      "A family safety app with live location, crash detection and SOS. I built the React Native app and the Next.js dashboard, on gRPC and Kafka services.",
    links: [{ label: "Source code", href: "https://github.com/NguyenVu04/track-nest" }],
  },
  {
    id: "handfight",
    title: "HandFight",
    background: "#1b0c42",
    ink: "#ffffff",
    description:
      "A two-player fighting game controlled by bare hands. MediaPipe reads the webcam, WebRTC carries the match.",
    links: [
      { label: "Play it", href: "https://handfight.vercel.app" },
      { label: "Source code", href: "https://github.com/bluez44/Handfight" },
    ],
  },
  {
    id: "rong",
    title: "Rong",
    background: "#bdf0a6",
    ink: "#083c29",
    description:
      "A trip planner for Vietnam that turns good places into a day-by-day route within budget. React Native, NestJS, Gemini.",
    note: "Phone screen rebuilt from the app’s code.",
    links: [{ label: "Source code", href: "https://github.com/bluez44/Rong" }],
  },
  {
    id: "spendlens",
    title: "SpendLens",
    background: "#ff9a78",
    ink: "#33100a",
    description:
      "An expense diary where every entry starts with a photo of the receipt. React Native and Expo.",
    note: "Screens rebuilt from the app’s code.",
    links: [{ label: "Source code", href: "https://github.com/bluez44/SpendLens" }],
  },
  {
    id: "expatcare",
    title: "Expatcare",
    background: "#c7d6ff",
    ink: "#14213d",
    description:
      "Carrot Global’s hub for relocation, visas and overseas HR. Next.js, Motion and Lottie, live on Vercel.",
    links: [
      { label: "Visit the site", href: "https://expatcare.vercel.app/" },
      { label: "Source code", href: "https://github.com/bluez44/expatecare" },
    ],
  },
  {
    id: "carrot",
    title: "Carrot Global VN",
    banner: "Carrot",
    background: "#ff7a24",
    ink: "#260d00",
    description:
      "The Carrot Global Vietnam website, moved from a legacy theme to a modern interface on WordPress.",
    links: [{ label: "Visit the site", href: "https://carrotglobal.vn/" }],
  },
];

export const tools: { sticker: StickerName; name: string }[] = [
  { sticker: "typescript", name: "TypeScript" },
  { sticker: "javascript", name: "JavaScript" },
  { sticker: "java", name: "Java" },
  { sticker: "react", name: "React" },
  { sticker: "nextjs", name: "Next.js" },
  { sticker: "vue", name: "Vue" },
  { sticker: "nuxt", name: "Nuxt" },
  { sticker: "reactNative", name: "React Native" },
  { sticker: "expo", name: "Expo" },
  { sticker: "nestjs", name: "NestJS" },
  { sticker: "nodejs", name: "Node.js" },
  { sticker: "springBoot", name: "Spring Boot" },
  { sticker: "wordpress", name: "WordPress" },
  { sticker: "tailwind", name: "Tailwind CSS" },
  { sticker: "redux", name: "Redux" },
  { sticker: "pinia", name: "Pinia" },
  { sticker: "socketio", name: "Socket.io" },
  { sticker: "postgresql", name: "PostgreSQL" },
  { sticker: "figma", name: "Figma" },
  { sticker: "webrtc", name: "WebRTC" },
  { sticker: "vercel", name: "Vercel" },
  { sticker: "claude", name: "Claude" },
];

export const packingTape: { text: string; sticker: StickerName }[] = [
  { text: "Handle exceptions with care", sticker: "brace" },
  { text: "Open source inside", sticker: "semicolon" },
  { text: "This side up", sticker: "cursor" },
  { text: "Semicolons included", sticker: "enterKey" },
  { text: "Keep away from merge conflicts", sticker: "bug" },
];

export const jobs: {
  company: string;
  position: string;
  dates: string;
  sticker: StickerName;
  summary: string;
}[] = [
  {
    company: "Carrot Global",
    position: "Front-end Developer.",
    dates: "June 2026, still there",
    sticker: "carrotGlobal",
    summary:
      "Internal web apps in Next.js, Node.js and WordPress, the redesign of the company site, and proofs of concept on Vercel for quick stakeholder tests.",
  },
  {
    company: "TalentGetGo",
    position: "Front-end Developer.",
    dates: "February to June 2026",
    sticker: "talentGetGo",
    summary:
      "Platform features in React and Nuxt, global state with Pinia, and a refactor of legacy logic.",
  },
  {
    company: "TMA Solutions",
    position: "Front-end Intern.",
    dates: "June to September 2025",
    sticker: "tma",
    summary:
      "Customer and internal web apps in React with Redux, plus n8n workflows and chat components.",
  },
];

export const certificates = {
  react:
    "https://certificates.dev/react/certificates/a2154acb-c66d-466a-bc12-6c97fab3bf92",
  scrum: "https://verified.sertifier.com/en/verify/96457173847611/",
};
