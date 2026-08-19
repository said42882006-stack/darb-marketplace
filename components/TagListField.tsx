"use client";

import { useState } from "react";
import { X } from "lucide-react";

export default function TagListField({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  const add = () => {
    const v = input.trim();
    if (!v || values.includes(v)) return;
    onChange([...values, v]);
    setInput("");
  };

  return (
    <div>
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="mt-1 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        />
        <button type="button" onClick={add} className="rounded-lg px-3 py-2 text-sm font-bold bg-sand border border-line text-ink hover:bg-line/30">
          إضافة
        </button>
      </div>
      {values.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {values.map((v) => (
            <span key={v} className="inline-flex items-center gap-1 rounded-full bg-sand border border-line px-2.5 py-1 text-xs text-ink">
              {v}
              <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`إزالة ${v}`}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
