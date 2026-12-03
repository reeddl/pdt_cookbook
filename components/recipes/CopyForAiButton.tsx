"use client";

import { useEffect, useRef, useState } from "react";
import { RiCheckLine, RiFileCopyLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

type CopyState = "idle" | "copied" | "failed";

/** Fallback for browsers without the async clipboard API (older iOS Safari, http). */
function copyWithTextarea(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the textarea fallback.
    }
  }
  return copyWithTextarea(text);
}

/**
 * Copies the recipe as Markdown with a short prompt on top, so it can be
 * pasted straight into Claude, ChatGPT or another assistant.
 */
export function CopyForAiButton({ text, className }: { text: string; className?: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function handleClick() {
    const ok = await copyText(text);
    setState(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const Icon = state === "copied" ? RiCheckLine : RiFileCopyLine;
  const label = state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy for AI";

  return (
    <Button
      variant="secondary"
      onClick={handleClick}
      className={className}
      title="Copy this recipe to paste into Claude, ChatGPT or another AI assistant"
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className="px-1" aria-live="polite">
        {label}
      </span>
    </Button>
  );
}
