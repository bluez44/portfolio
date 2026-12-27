import { UnboxingPage } from "@/components/unboxing/unboxing-page";
import { GITHUB_HREF, LINKEDIN_HREF } from "@/components/unboxing/content";
import { VisitorTracker } from "@/components/VisitorTracker";
import { SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Võ Lê Quang Vinh",
      alternateName: ["Vo Le Quang Vinh", "Quang Vinh", "Tom"],
      jobTitle: "Fullstack Software Engineer",
      url: SITE_URL,
      image: `${SITE_URL}/portrait.jpg`,
      email: "mailto:vlqvinh444@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ho Chi Minh City",
        addressCountry: "VN",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "VNUHCM - Ho Chi Minh University of Technology (HCMUT)",
      },
      knowsAbout: [
        "React",
        "Next.js",
        "Vue.js",
        "React Native",
        "NestJS",
        "Node.js",
        "TypeScript",
      ],
      sameAs: [GITHUB_HREF, LINKEDIN_HREF],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Võ Lê Quang Vinh Portfolio",
      inLanguage: "en",
      author: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <VisitorTracker />
      <UnboxingPage />
    </>
  );
}
