/**
 * MDMeUp — Typed API Client
 * All communication with the FastAPI backend goes through these functions.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ConversionStatus = "pending" | "processing" | "completed" | "failed";
export type EngineUsed = "docling" | "marker" | "tesseract" | "pymupdf" | "python-docx" | "stub";
export type RepairInstruction =
  | "fix_formatting"
  | "repair_tables"
  | "improve_hierarchy"
  | "clean_markdown";

export interface UploadResponse {
  job_id: string;
  filename: string;
  size_bytes: number;
  status: ConversionStatus;
  message: string;
}

export interface ConversionJob {
  job_id: string;
  filename: string;
  size_bytes: number;
  status: ConversionStatus;
  engine_used: EngineUsed | null;
  progress: number;
  markdown: string | null;
  images: string[];
  error: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface StatusResponse {
  job_id: string;
  status: ConversionStatus;
  progress: number;
  engine_used: EngineUsed | null;
  error: string | null;
}

export interface RepairResponse {
  original_markdown: string;
  repaired_markdown: string;
  instruction: RepairInstruction;
  tokens_used: number | null;
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Accept": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(detail?.detail ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** Upload a file and get a job_id back. */
export async function uploadFile(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  return request<UploadResponse>("/api/upload", { method: "POST", body: form });
}

/** Poll status of a conversion job. */
export async function getStatus(jobId: string): Promise<StatusResponse> {
  return request<StatusResponse>(`/api/status/${jobId}`);
}

/** Get full job details (including markdown). */
export async function getJob(jobId: string): Promise<ConversionJob> {
  return request<ConversionJob>(`/api/jobs/${jobId}`);
}

/** Fetch all recent jobs. */
export async function listJobs(limit = 20): Promise<ConversionJob[]> {
  return request<ConversionJob[]>(`/api/jobs?limit=${limit}`);
}

/** Trigger an AI repair action. */
export async function repairMarkdown(
  markdown: string,
  instruction: RepairInstruction,
  jobId?: string,
): Promise<RepairResponse> {
  return request<RepairResponse>("/api/repair", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ markdown, instruction, job_id: jobId }),
  });
}

/** Returns the download URL for a job (not fetched — used as href). */
export function getDownloadUrl(jobId: string, format: "md" | "zip"): string {
  return `${API_BASE}/api/download/${jobId}?format=${format}`;
}
