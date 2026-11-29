import type { Metadata } from "next";
import { DocsHomeClient } from "@/components/docs/DocsHomeClient";

export const metadata: Metadata = {
  title: "Documentation & Knowledge Base · Bridge3 Academy",
  description:
    "Comprehensive guides, curriculum architecture, workshop submission guidelines, XP rules, and certification standards for Bridge3 Academy students and ecosystem sponsors.",
};

export default function DocsHomePage() {
  return <DocsHomeClient />;
}
