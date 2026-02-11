"use client";

import { VERSIONS, VERSION_META } from "@/lib/versions";
import type { UniswapVersion } from "@/lib/versions";

interface VersionSelectorProps {
  value: UniswapVersion;
  onChange: (v: UniswapVersion) => void;
}

export function VersionSelector({ value, onChange }: VersionSelectorProps) {
  return (
    <div className="flex gap-1 mb-4">
      {VERSIONS.map((v) => {
        const meta = VERSION_META[v];
        const active = v === value;
        return (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${
              active
                ? `${meta.bgColor} text-cream-50`
                : "bg-cream-200 text-brown-400 hover:bg-cream-300"
            }`}
          >
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
