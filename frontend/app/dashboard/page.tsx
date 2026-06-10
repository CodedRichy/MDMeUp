import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Dashboard — MDMeUp",
  description: "Upload and convert your PDF or DOCX files into clean Markdown.",
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen animated-gradient">
      <Navbar />
      <Dashboard />
    </div>
  );
}
