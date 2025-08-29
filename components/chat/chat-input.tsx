"use client";
import { useState, useRef, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CornerDownLeft, Loader2, StopCircle } from "lucide-react";

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  streaming?: boolean;
  onStop?: () => void;
}

export function ChatInput({
  onSend,
  disabled,
  streaming,
  onStop,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const submit = useCallback(() => {
    if (!value.trim()) return;
    onSend(value.trim());
    setValue("");
    ref.current?.focus();
  }, [value, onSend]);

  return (
    <div className="relative w-full space-y-2">
      <Textarea
        ref={ref}
        value={value}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask anything... (Shift+Enter for newline)"
        className="min-h-[90px] resize-none rounded-xl border bg-background/60 px-4 py-3 pr-16 text-sm shadow-sm backdrop-blur focus-visible:ring-1"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      <div className="absolute bottom-3 right-3 flex items-center gap-1">
        {streaming ? (
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-destructive"
            type="button"
            onClick={onStop}
          >
            <StopCircle className="h-4 w-4" />
          </Button>
        ) : null}
        <Button
          size="icon"
          variant="secondary"
          className="h-8 w-8"
          disabled={disabled || !value.trim()}
          onClick={submit}
          type="button"
        >
          {disabled && !streaming ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CornerDownLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
      <p className="text-[10px] text-muted-foreground px-1">
        AI can make mistakes. Verify important info.
      </p>
    </div>
  );
}
