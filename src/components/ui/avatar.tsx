import * as React from "react";
import { cn } from "@/lib/utils";

export function Avatar({
  src,
  alt,
  fallback,
  className,
}: {
  src?: string | null;
  alt?: string;
  fallback?: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const hasError = src ? failedSrc === src : false;

  return (
    <div
      className={cn(
        "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 items-center justify-center font-semibold text-slate-600 text-sm",
        className
      )}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={alt || "Avatar"}
          className="aspect-square h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span>{fallback || (alt ? alt.slice(0, 2).toUpperCase() : "U")}</span>
      )}
    </div>
  );
}
