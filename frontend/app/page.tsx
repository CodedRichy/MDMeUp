import Link from "next/link";
import { Navbar } from "@/components/navbar";
import {
  FileText,
  CheckCircle2,
  Zap,
  Shield,
  Table2,
  Code2,
  Binary,
  Layers,
  ArrowRight,
  Star,
  X,
} from "lucide-react";

// ─────────────────────────────────────────────
// Static data
// ─────────────────────────────────────────────

const FEATURES = [
  {
    icon: <Layers className="h-5 w-5" />,
    title: "Layout Preservation",
    desc: "Headings, nested lists, and document structure stay intact — no flattening.",
  },
  {
    icon: <Table2 className="h-5 w-5" />,
    title: "Perfect Tables",
    desc: "Complex multi-column tables are converted to clean GFM pipe syntax.",
  },
  {
    icon: <Binary className="h-5 w-5" />,
    title: "Equations",
    desc: "LaTeX math expressions are detected and wrapped in $ ... $ delimiters.",
  },
  {
    icon: <Code2 className="h-5 w-5" />,
    title: "Code Blocks",
    desc: "Code is detected by font or indentation and fenced with language hints.",
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: "AI Repair",
    desc: "One-click LLM cleanup for malformed tables, broken hierarchy, and OCR noise.",
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: "Privacy First",
    desc: "Files are processed in memory and never persisted to third-party storage.",
  },
];

const CONVERTERS_FAIL = [
  "Jumbled paragraph order",
  "Tables turned into unreadable prose",
  "Missing or mangled headings",
  "Equations lost or garbled",
  "Code blocks not fenced",
  "OCR noise left in output",
];

const EXAMPLE_INPUT = `Sales Report Q1 2024
Revenue: $1,200,000

Region     Q1       Q2
East       $400K    $450K
West       $350K    $380K
Total      $750K    $830K`;

const EXAMPLE_OUTPUT = `# Sales Report Q1 2024

**Revenue:** $1,200,000

| Region | Q1    | Q2    |
|--------|-------|-------|
| East   | $400K | $450K |
| West   | $350K | $380K |
| Total  | $750K | $830K |`;

const TESTIMONIALS = [
  {
    name: "Alex K.",
    role: "Research Engineer",
    quote:
      "I've tried every PDF-to-markdown tool. MDMeUp is the first that gives me output I can use directly in Obsidian without manual cleanup.",
    stars: 5,
  },
  {
    name: "Sarah M.",
    role: "Technical Writer",
    quote:
      "The table repair button is magic. Complex academic tables that used to take me 20 minutes to fix now take one click.",
    stars: 5,
  },
  {
    name: "Jordan L.",
    role: "ML Engineer",
    quote:
      "Using this for RAG pipelines. The markdown quality is night and day compared to anything else I've tried.",
    stars: 5,
  },
];

const PRICING = [
  {
    name: "Free",
    price: "$0",
    period: "",
    description: "Get started — no credit card required",
    features: [
      "20 pages / month",
      "PDF + DOCX support",
      "Basic markdown export",
      "Copy to clipboard",
    ],
    cta: "Start for free",
    href: "/dashboard",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/mo",
    description: "For power users and researchers",
    features: [
      "Unlimited pages",
      "Files up to 200 MB",
      "AI Repair actions",
      "Batch processing",
      "ZIP export with images",
      "Priority processing",
    ],
    cta: "Start Pro trial",
    href: "/dashboard",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For teams and production workflows",
    features: [
      "Everything in Pro",
      "REST API access",
      "Self-hosted option",
      "SSO / SAML",
      "SLA + support",
      "Private deployment",
    ],
    cta: "Contact us",
    href: "mailto:hello@mdmeup.app",
    highlighted: false,
  },
];

const FAQ = [
  {
    q: "What file types are supported?",
    a: "PDF and DOCX/DOC files. Scanned image PDFs are handled via Tesseract OCR fallback.",
  },
  {
    q: "Does the AI see my document content?",
    a: "Only when you click an AI Repair button. Raw extraction is done locally with open-source tools.",
  },
  {
    q: "What markdown flavour does it output?",
    a: "GitHub Flavored Markdown (GFM) — compatible with Obsidian, Notion, GitHub, and any LLM.",
  },
  {
    q: "Can I self-host MDMeUp?",
    a: "Yes — the full source is available for Enterprise customers with a self-hosted deployment guide.",
  },
  {
    q: "How is this different from Adobe Acrobat export?",
    a: "Acrobat focuses on visual fidelity. MDMeUp focuses on semantic fidelity — clean, readable Markdown that's ready for downstream use.",
  },
];

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="animated-gradient min-h-screen">
        {/* ── HERO ── */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center overflow-hidden">
          {/* Background blobs */}
          <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="absolute top-20 right-1/4 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-6">
              <Zap className="h-3.5 w-3.5" />
              Now powered by Docling + Marker engines
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-foreground leading-none">
              Convert PDFs into{" "}
              <span className="gradient-text">beautiful Markdown.</span>
            </h1>

            <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              The PDF-to-Markdown converter that actually preserves formatting.
              <br className="hidden sm:block" />
              Tables, headings, equations, code blocks — all intact.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
              <Link
                href="/dashboard"
                id="hero-cta"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-base shadow-xl shadow-primary/25 hover:bg-primary/90 hover:scale-105 hover:shadow-primary/40 transition-all duration-200"
              >
                Upload a document
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
              <Link
                href="/#features"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl border border-border bg-secondary/50 text-foreground font-semibold text-base hover:bg-secondary hover:border-primary/30 transition-all duration-200"
              >
                See how it works
              </Link>
            </div>
          </div>
        </section>

        {/* ── DEMO — Before/After ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Before */}
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-red-500/5">
                <X className="h-4 w-4 text-red-400" />
                <span className="text-sm font-semibold text-red-400">Raw document text</span>
              </div>
              <pre className="p-4 text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">
                {EXAMPLE_INPUT}
              </pre>
            </div>
            {/* After */}
            <div className="glass rounded-2xl overflow-hidden glow">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-primary/20 bg-primary/5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-semibold text-emerald-400">Clean Markdown output</span>
              </div>
              <pre className="p-4 text-xs text-foreground whitespace-pre-wrap font-mono leading-relaxed">
                {EXAMPLE_OUTPUT}
              </pre>
            </div>
          </div>
        </section>

        {/* ── WHY EXISTING CONVERTERS FAIL ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="glass rounded-3xl px-8 py-10">
            <h2 className="text-2xl font-bold text-center mb-2">Why other converters fail</h2>
            <p className="text-muted-foreground text-center mb-8 text-sm">
              Most tools focus on conversion speed, not output quality.
            </p>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {CONVERTERS_FAIL.map((fail) => (
                <div
                  key={fail}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/5 border border-red-500/10"
                >
                  <X className="h-4 w-4 text-red-400 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{fail}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Everything you need, nothing you don&apos;t.
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Built for researchers, writers, developers, and anyone who works with documents.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="glass rounded-2xl p-6 hover:border-primary/20 transition-all duration-200 group hover:-translate-y-0.5"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 group-hover:bg-primary/20 transition-all">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black">Loved by people who live in documents.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass rounded-2xl p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── PRICING ── */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black">Simple, transparent pricing.</h2>
            <p className="mt-3 text-muted-foreground">No seat fees. No surprises.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 items-start">
            {PRICING.map((plan) => (
              <div
                key={plan.name}
                className={`glass rounded-2xl p-6 flex flex-col gap-4 ${
                  plan.highlighted
                    ? "border-primary/40 bg-primary/5 glow scale-[1.02]"
                    : ""
                }`}
              >
                {plan.highlighted && (
                  <div className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold border border-primary/30">
                    Most popular
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-4xl font-black text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground text-sm">{plan.period}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                </div>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`mt-auto block text-center px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    plan.highlighted
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
                      : "border border-border bg-secondary/50 hover:bg-secondary hover:border-primary/30"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 pb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black">Frequently asked questions.</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map((item) => (
              <div key={item.q} className="glass rounded-2xl px-6 py-5">
                <h3 className="font-semibold text-foreground mb-1.5">{item.q}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA FOOTER ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
          <div className="glass rounded-3xl px-8 py-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10 pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">
                Ready for beautiful Markdown?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                Drop your first document in seconds. No sign-up required on the free plan.
              </p>
              <Link
                href="/dashboard"
                id="footer-cta"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-base shadow-xl shadow-primary/25 hover:bg-primary/90 hover:scale-105 transition-all"
              >
                Upload a document
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/50 py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} MDMeUp. Built with FastAPI + Next.js.
        </footer>
      </main>
    </>
  );
}
