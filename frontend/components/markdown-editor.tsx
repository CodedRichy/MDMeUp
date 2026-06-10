"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Copy,
  Check,
  Wand2,
  Table2,
  AlignLeft,
  Sparkles,
  Loader2,
  ChevronDown,
} from "lucide-react";
import type { RepairInstruction } from "@/lib/api";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRepair: (instruction: RepairInstruction) => Promise<void>;
  isRepairing?: boolean;
  className?: string;
}

const REPAIR_ACTIONS: {
  key: RepairInstruction;
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    key: "fix_formatting",
    label: "Fix formatting",
    icon: <Wand2 className="h-3.5 w-3.5" />,
    description: "Fix bold, italic, spacing, list indentation",
  },
  {
    key: "repair_tables",
    label: "Repair tables",
    icon: <Table2 className="h-3.5 w-3.5" />,
    description: "Fix broken pipes and table alignment",
  },
  {
    key: "improve_hierarchy",
    label: "Improve hierarchy",
    icon: <AlignLeft className="h-3.5 w-3.5" />,
    description: "Fix heading structure and document outline",
  },
  {
    key: "clean_markdown",
    label: "Full cleanup",
    icon: <Sparkles className="h-3.5 w-3.5" />,
    description: "Complete clean — remove OCR artifacts",
  },
];

export function MarkdownEditor({
  value,
  onChange,
  onRepair,
  isRepairing = false,
  className,
}: MarkdownEditorProps) {
  const [copied, setCopied] = useState(false);
  const [activeRepair, setActiveRepair] = useState<RepairInstruction | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRepair = async (instruction: RepairInstruction) => {
    setActiveRepair(instruction);
    try {
      await onRepair(instruction);
    } finally {
      setActiveRepair(null);
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card/50 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-1 flex-wrap">
          {REPAIR_ACTIONS.map((action) => (
            <button
              key={action.key}
              id={`repair-${action.key}`}
              onClick={() => handleRepair(action.key)}
              disabled={isRepairing || !value.trim()}
              title={action.description}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium",
                "border border-border bg-secondary/50 text-muted-foreground",
                "hover:bg-primary/10 hover:text-primary hover:border-primary/30",
                "transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
                activeRepair === action.key && "bg-primary/15 text-primary border-primary/40",
              )}
            >
              {activeRepair === action.key ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                action.icon
              )}
              {action.label}
            </button>
          ))}
        </div>

        <button
          id="copy-markdown-btn"
          onClick={handleCopy}
          disabled={!value.trim()}
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
            "border border-border bg-secondary/50 text-muted-foreground",
            "hover:bg-primary/10 hover:text-primary hover:border-primary/30",
            "transition-all duration-150 disabled:opacity-40",
            copied && "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          )}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Editor area */}
      <div className="relative flex-1 min-h-0">
        {isRepairing && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <div className="flex items-center gap-3 px-5 py-3 rounded-xl glass shadow-xl border border-primary/20">
              <Loader2 className="h-5 w-5 text-primary animate-spin" />
              <span className="text-sm font-medium">AI is repairing your markdown…</span>
            </div>
          </div>
        )}
        <textarea
          ref={textareaRef}
          id="markdown-editor-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          placeholder="Your converted Markdown will appear here…"
          className={cn(
            "w-full h-full resize-none bg-transparent",
            "px-4 py-3 text-sm font-mono leading-relaxed",
            "text-foreground placeholder:text-muted-foreground/40",
            "outline-none focus:outline-none",
            "scrollbar-thin",
          )}
        />
      </div>

      {/* Footer stats */}
      {value && (
        <div className="flex items-center gap-4 px-4 py-2 border-t border-border bg-card/30 text-xs text-muted-foreground flex-shrink-0">
          <span>{value.split("\n").length} lines</span>
          <span>{value.length.toLocaleString()} chars</span>
          <span>{value.split(/\s+/).filter(Boolean).length.toLocaleString()} words</span>
        </div>
      )}
    </div>
  );
}
