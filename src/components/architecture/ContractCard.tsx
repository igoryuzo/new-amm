"use client";

interface ContractCardProps {
  title: string;
  layer: "Core" | "Periphery";
  responsibilities: string[];
  keyFunctions: string[];
  insight: string;
}

export function ContractCard({
  title,
  layer,
  responsibilities,
  keyFunctions,
  insight,
}: ContractCardProps) {
  const isCore = layer === "Core";

  return (
    <div
      className={`rounded-xl border-2 p-5 ${
        isCore
          ? "border-brown-400/40 bg-cream-100"
          : "border-gold-400/40 bg-cream-50"
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            isCore
              ? "bg-brown-500 text-cream-50"
              : "bg-gold-500 text-cream-50"
          }`}
        >
          {layer}
        </span>
        <h3 className="text-lg font-bold text-brown-700">{title}</h3>
      </div>

      <div className="space-y-3">
        <div>
          <h4 className="text-xs font-semibold text-brown-500 uppercase tracking-wide mb-1">
            Responsibilities
          </h4>
          <ul className="space-y-1">
            {responsibilities.map((r, i) => (
              <li key={i} className="text-sm text-brown-600 flex gap-2">
                <span className="text-brown-300 shrink-0">-</span>
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-brown-500 uppercase tracking-wide mb-1">
            Key Functions
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {keyFunctions.map((fn, i) => (
              <code
                key={i}
                className="text-xs bg-cream-200 text-brown-600 px-2 py-0.5 rounded font-mono"
              >
                {fn}
              </code>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-cream-300">
          <p className="text-xs text-brown-400 italic leading-relaxed">
            {insight}
          </p>
        </div>
      </div>
    </div>
  );
}
