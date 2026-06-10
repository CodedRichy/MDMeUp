import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MDMeUp — PDF to Beautiful Markdown",
  description:
    "Convert PDFs and DOCX files into clean, structured Markdown with perfect formatting preservation. Built for Obsidian, Notion, GitHub, and LLM ingestion.",
  keywords: ["PDF to Markdown", "DOCX to Markdown", "document converter", "markdown generator"],
  authors: [{ name: "MDMeUp" }],
  openGraph: {
    title: "MDMeUp — PDF to Beautiful Markdown",
    description: "The PDF-to-Markdown converter that actually preserves formatting.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
