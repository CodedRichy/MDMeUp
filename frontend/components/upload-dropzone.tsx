"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";
import { FileText, Upload, X, AlertCircle, Loader2 } from "lucide-react";
import { formatBytes } from "@/lib/utils";

interface DropzoneFile extends File {
  preview?: string;
}

interface UploadDropzoneProps {
  onUpload: (file: File) => Promise<void>;
  isUploading?: boolean;
  className?: string;
}

export function UploadDropzone({
  onUpload,
  isUploading = false,
  className,
}: UploadDropzoneProps) {
  const [error, setError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<DropzoneFile | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejections: any[]) => {
      setError(null);

      if (rejections.length > 0) {
        const msgs = rejections
          .flatMap((r) => r.errors.map((e: any) => e.message))
          .join(", ");
        setError(msgs);
        return;
      }

      const file = acceptedFiles[0];
      if (!file) return;
      setPendingFile(file);

      try {
        await onUpload(file);
        setPendingFile(null);
      } catch (err: any) {
        setError(err.message ?? "Upload failed. Please try again.");
        setPendingFile(null);
      }
    },
    [onUpload],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
    },
    maxSize: 50 * 1024 * 1024,
    multiple: false,
    disabled: isUploading,
  });

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        id="upload-dropzone"
        className={cn(
          "relative flex flex-col items-center justify-center",
          "min-h-[220px] rounded-2xl border-2 border-dashed",
          "transition-all duration-200 cursor-pointer group",
          isDragActive && !isDragReject
            ? "border-primary bg-primary/5 scale-[1.01]"
            : isDragReject
            ? "border-destructive bg-destructive/5"
            : "border-border hover:border-primary/50 hover:bg-primary/[0.03]",
          isUploading && "pointer-events-none opacity-60",
        )}
      >
        <input {...getInputProps()} id="file-input" />

        {/* Background glow on hover */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {isUploading ? (
          <div className="flex flex-col items-center gap-3 z-10">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground font-medium">
              Processing{" "}
              <span className="text-foreground font-semibold">{pendingFile?.name}</span>…
            </p>
          </div>
        ) : isDragActive ? (
          <div className="flex flex-col items-center gap-3 z-10">
            <Upload className="h-10 w-10 text-primary animate-bounce" />
            <p className="text-base font-semibold text-primary">Drop to convert</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 z-10 px-6 text-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
              <div className="relative h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <FileText className="h-8 w-8 text-primary" />
              </div>
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">
                Drop a PDF or DOCX here
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                or{" "}
                <span className="text-primary font-medium underline underline-offset-2 cursor-pointer">
                  browse files
                </span>{" "}
                — up to 50 MB
              </p>
            </div>
            <div className="flex gap-2 mt-1">
              {[".pdf", ".docx", ".doc"].map((ext) => (
                <span
                  key={ext}
                  className="px-2 py-0.5 rounded-md bg-secondary text-xs font-mono text-muted-foreground border border-border"
                >
                  {ext}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 mt-3 text-destructive text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
