"use client";

import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { normalizeSkills } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Chip input: type a skill and press Enter or comma. Paste "react, node, sql" to add several. */
export function SkillsInput({
  id,
  value,
  onChange,
  invalid,
}: {
  id?: string;
  value: string[];
  onChange: (skills: string[]) => void;
  invalid?: boolean;
}) {
  const [draft, setDraft] = useState("");

  const commit = (text: string) => {
    const parts = text.split(",");
    if (parts.some((p) => p.trim())) onChange(normalizeSkills([...value, ...parts]));
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit(draft);
    } else if (e.key === "Backspace" && draft === "" && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-8 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input px-1.5 py-1 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        invalid && "border-destructive",
      )}
    >
      {value.map((skill) => (
        <span key={skill} className="inline-flex h-6 items-center gap-1 rounded-md bg-secondary pr-1 pl-2 text-xs font-medium">
          {skill}
          <button
            type="button"
            onClick={() => onChange(value.filter((s) => s !== skill))}
            className="grid size-4 place-items-center rounded text-muted-foreground hover:bg-background hover:text-foreground"
            aria-label={`Remove ${skill}`}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => (e.target.value.includes(",") ? commit(e.target.value) : setDraft(e.target.value))}
        onKeyDown={onKeyDown}
        onBlur={() => draft.trim() && commit(draft)}
        placeholder={value.length ? "Add more…" : "react, sql, dsa…"}
        className="h-6 min-w-24 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
      />
    </div>
  );
}
