"use client";

import { useState, useEffect, useCallback } from "react";
import { cn, formatBytes, formatDate } from "@/lib/utils";
import {
  uploadFile,
  getStatus,
  getJob,
  repairMarkdown,
  getDownloadUrl,
  listJobs,
  type ConversionJob,
  type RepairInstruction,
} from "@/lib/api";
import { UploadDropzone } from "@/components/upload-dropzone";
import { MarkdownEditor } from "@/components/markdown-editor";
import {
  FileText,
  Download,
  Archive,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  ChevronRight,
  Cpu,
} from "lucide-react";

const ENGINE_LABELS: Record<string, string> = {
  docling: "Docling",
  marker: "Marker",
  tesseract: "Tesseract OCR",
  stub: "Demo Mode",
};

const STATUS_COLORS: Record<string, string> = {
  completed: "text-emerald-400",
  failed: "text-red-400",
  processing: "text-yellow-400",
  pending: "text-muted-foreground",
};

export function Dashboard() {
  const [activeJob, setActiveJob] = useState<ConversionJob | null>(null);
  const [recentJobs, setRecentJobs] = useState<ConversionJob[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [isRepairing, setIsRepairing] = useState(false);
  const [markdown, setMarkdown] = useState("");

  // Load recent jobs on mount
  useEffect(() => {
    listJobs(10).then(setRecentJobs).catch(() => {});
  }, []);

  // Sync markdown when active job changes
  useEffect(() => {
    if (activeJob?.markdown) {
      setMarkdown(activeJob.markdown);
    }
  }, [activeJob?.job_id]);

  // Poll active job until done
  useEffect(() => {
    if (!activeJob) return;
    if (activeJob.status === "completed" || activeJob.status === "failed") return;

    setIsPolling(true);
    const interval = setInterval(async () => {
      try {
        const status = await getStatus(activeJob.job_id);
        if (status.status === "completed" || status.status === "failed") {
          clearInterval(interval);
          setIsPolling(false);
          const full = await getJob(activeJob.job_id);
          setActiveJob(full);
          setRecentJobs((prev) => {
            const idx = prev.findIndex((j) => j.job_id === full.job_id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = full;
              return updated;
            }
            return [full, ...prev];
          });
        } else {
          setActiveJob((prev) =>
            prev
              ? { ...prev, status: status.status, progress: status.progress }
              : prev,
          );
        }
      } catch {
        clearInterval(interval);
        setIsPolling(false);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [activeJob?.job_id, activeJob?.status]);

  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    setMarkdown("");
    try {
      const response = await uploadFile(file);
      const job: ConversionJob = {
        job_id: response.job_id,
        filename: response.filename,
        size_bytes: response.size_bytes,
        status: response.status,
        engine_used: null,
        progress: 0,
        markdown: null,
        images: [],
        error: null,
        created_at: new Date().toISOString(),
        completed_at: null,
      };
      setActiveJob(job);
      setRecentJobs((prev) => [job, ...prev.slice(0, 9)]);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleRepair = useCallback(
    async (instruction: RepairInstruction) => {
      if (!markdown.trim() || !activeJob) return;
      setIsRepairing(true);
      try {
        const result = await repairMarkdown(markdown, instruction, activeJob.job_id);
        setMarkdown(result.repaired_markdown);
      } catch (err: any) {
        console.error("Repair failed:", err.message);
      } finally {
        setIsRepairing(false);
      }
    },
    [markdown, activeJob],
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] gap-4 p-4">
      {/* ── Left Sidebar ── */}
      <div className="w-72 flex-shrink-0 flex flex-col gap-4">
        {/* Upload */}
        <div className="glass rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-3">New Conversion</h2>
          <UploadDropzone onUpload={handleUpload} isUploading={isUploading} />
        </div>

        {/* Recent conversions */}
        <div className="glass rounded-2xl p-4 flex-1 overflow-hidden flex flex-col">
          <h2 className="text-sm font-semibold text-foreground mb-3">Recent</h2>
          {recentJobs.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center mt-8">
              No conversions yet. Upload a file to get started.
            </p>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-1.5 -mx-1 px-1">
              {recentJobs.map((job) => (
                <button
                  key={job.job_id}
                  onClick={() => {
                    setActiveJob(job);
                    if (job.markdown) setMarkdown(job.markdown);
                  }}
                  className={cn(
                    "w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-xl",
                    "border transition-all duration-150",
                    activeJob?.job_id === job.job_id
                      ? "border-primary/40 bg-primary/10"
                      : "border-transparent hover:border-border hover:bg-secondary/50",
                  )}
                >
                  <FileText className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate text-foreground">
                      {job.filename}
                    </p>
                    <p className={cn("text-xs capitalize mt-0.5", STATUS_COLORS[job.status])}>
                      {job.status}
                      {job.engine_used && job.status === "completed" && (
                        <span className="text-muted-foreground/60 ml-1 font-normal">
                          · {ENGINE_LABELS[job.engine_used] ?? job.engine_used}
                        </span>
                      )}
                    </p>
                  </div>
                  {(job.status === "processing" || job.status === "pending") && (
                    <Loader2 className="h-3.5 w-3.5 flex-shrink-0 text-yellow-400 animate-spin mt-0.5" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="flex-1 min-w-0 flex flex-col gap-4">
        {activeJob ? (
          <>
            {/* Job Header */}
            <div className="glass rounded-2xl px-5 py-3.5 flex items-center gap-4 flex-shrink-0">
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-sm font-semibold text-foreground truncate">
                    {activeJob.filename}
                  </h1>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    <span>{formatBytes(activeJob.size_bytes)}</span>
                    {activeJob.engine_used && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Cpu className="h-3 w-3" />
                          {ENGINE_LABELS[activeJob.engine_used]}
                        </span>
                      </>
                    )}
                    {activeJob.created_at && (
                      <>
                        <span>·</span>
                        <span>{formatDate(activeJob.created_at)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Status badge */}
              <div
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border",
                  activeJob.status === "completed"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : activeJob.status === "failed"
                    ? "bg-red-500/10 text-red-400 border-red-500/20"
                    : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
                )}
              >
                {activeJob.status === "completed" && <CheckCircle2 className="h-3.5 w-3.5" />}
                {activeJob.status === "failed" && <XCircle className="h-3.5 w-3.5" />}
                {(activeJob.status === "processing" || activeJob.status === "pending") && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                <span className="capitalize">{activeJob.status}</span>
                {(activeJob.status === "processing" || activeJob.status === "pending") && (
                  <span className="ml-1 opacity-70">{activeJob.progress}%</span>
                )}
              </div>

              {/* Export actions */}
              {activeJob.status === "completed" && (
                <div className="flex items-center gap-2">
                  <a
                    id="download-md-btn"
                    href={getDownloadUrl(activeJob.job_id, "md")}
                    download
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                      "border border-border bg-secondary/50 text-muted-foreground",
                      "hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all",
                    )}
                  >
                    <Download className="h-3.5 w-3.5" />
                    .md
                  </a>
                  <a
                    id="download-zip-btn"
                    href={getDownloadUrl(activeJob.job_id, "zip")}
                    download
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                      "border border-border bg-secondary/50 text-muted-foreground",
                      "hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all",
                    )}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    .zip
                  </a>
                </div>
              )}
            </div>

            {/* Progress bar */}
            {(activeJob.status === "processing" || activeJob.status === "pending") && (
              <div className="w-full bg-secondary rounded-full h-1 overflow-hidden flex-shrink-0">
                <div
                  className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(activeJob.progress, 5)}%` }}
                />
              </div>
            )}

            {/* Error state */}
            {activeJob.status === "failed" && activeJob.error && (
              <div className="glass rounded-2xl px-5 py-4 border border-red-500/20 bg-red-500/5">
                <p className="text-sm text-red-400">
                  <strong>Conversion failed:</strong> {activeJob.error}
                </p>
              </div>
            )}

            {/* Editor panel */}
            {(activeJob.status === "completed" ||
              (activeJob.status !== "failed" && markdown)) && (
              <div className="flex-1 min-h-0 glass rounded-2xl overflow-hidden">
                <MarkdownEditor
                  value={markdown}
                  onChange={setMarkdown}
                  onRepair={handleRepair}
                  isRepairing={isRepairing}
                  className="h-full"
                />
              </div>
            )}

            {/* Processing placeholder */}
            {(activeJob.status === "processing" || activeJob.status === "pending") &&
              !markdown && (
                <div className="flex-1 glass rounded-2xl flex flex-col items-center justify-center gap-4 text-center">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl animate-pulse" />
                    <Loader2 className="relative h-12 w-12 text-primary animate-spin" />
                  </div>
                  <div>
                    <p className="text-base font-semibold">Converting your document…</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      This usually takes 5–30 seconds
                    </p>
                  </div>
                </div>
              )}
          </>
        ) : (
          /* Empty state */
          <div className="flex-1 glass rounded-2xl flex flex-col items-center justify-center gap-6 text-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/10 blur-3xl" />
              <div className="relative h-24 w-24 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <FileText className="h-12 w-12 text-primary/70" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Ready to convert</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                Upload a PDF or DOCX file to get clean, structured Markdown in seconds.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
