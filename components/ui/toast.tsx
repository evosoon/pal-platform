"use client";
import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-50 mx-auto flex w-full max-w-md flex-col gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto rounded-md border bg-card p-3 shadow-lg",
            t.variant === "success" && "border-green-600/40",
            t.variant === "error" && "border-red-600/40"
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              {t.title && <div className="text-sm font-semibold">{t.title}</div>}
              {t.description && <div className="text-xs text-muted-foreground">{t.description}</div>}
            </div>
            <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => dismiss(t.id)}>关闭</button>
          </div>
        </div>
      ))}
    </div>
  );
}

