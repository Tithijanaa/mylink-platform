import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, _formatStr: string = "PPP"): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date: string | Date): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function truncateText(text: string, maxLength: number = 100): string {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/**
 * Strips markdown asterisks (**bold**, *italic*), double-dashes (--), em-dashes (—),
 * and raw formatting so pasted and AI-generated text is 100% clean for LinkedIn publishing.
 */
export function stripMarkdownForLinkedIn(text: string): string {
  if (!text) return "";
  return text
    // Replace **bold** with clean text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    // Replace *italic* with clean text (while preserving bullet points)
    .replace(/(?<!^[\s*]*)\*([^*]+?)\*/g, "$1")
    // Replace __bold__ with clean text
    .replace(/__(.*?)__/g, "$1")
    // Replace _italic_ with clean text
    .replace(/(?<!\w)_([^_]+?)_(?!\w)/g, "$1")
    // Replace double dashes -- with clean single dash or comma
    .replace(/\s*--\s*/g, " - ")
    // Replace markdown headers (# Header) with clean text
    .replace(/^#{1,6}\s+(.*)$/gm, "$1")
    // Replace backticks `code` with clean text
    .replace(/`([^`]+)`/g, "$1");
}
