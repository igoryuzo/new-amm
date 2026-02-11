"use client";

import { useState } from "react";
import { Highlight } from "prism-react-renderer";
import { snippetsByVersion } from "@/data/code-snippets-data";
import { VersionSelector } from "@/components/VersionSelector";
import type { UniswapVersion } from "@/lib/versions";
import { VERSION_META } from "@/lib/versions";

// Custom warm theme for prism
const warmTheme = {
  plain: {
    color: "#4a3520",
    backgroundColor: "#fdf8f0",
  },
  styles: [
    { types: ["comment", "prolog"], style: { color: "#a68b6b", fontStyle: "italic" as const } },
    { types: ["keyword", "builtin"], style: { color: "#8b6f47", fontWeight: "bold" as const } },
    { types: ["function"], style: { color: "#6b4f2e" } },
    { types: ["string", "char"], style: { color: "#6b9e6b" } },
    { types: ["number"], style: { color: "#c49a38" } },
    { types: ["operator", "punctuation"], style: { color: "#a68b6b" } },
    { types: ["class-name", "type"], style: { color: "#5b8fa8" } },
    { types: ["variable", "property"], style: { color: "#4a3520" } },
  ],
};

const versionDescriptions: Record<UniswapVersion, string> = {
  v2: "How the constant product formula translates to production Solidity — with the design patterns that make it gas-efficient and secure.",
  v3: "Concentrated liquidity introduces tick-based positions, a swap loop that crosses ticks, and callback-based token payments.",
  v4: "The singleton PoolManager, flash accounting via EIP-1153 transient storage, and the hooks system that enables extensible pool logic.",
};

export function CodeSnippets() {
  const [version, setVersion] = useState<UniswapVersion>("v2");
  const [activeTab, setActiveTab] = useState(0);

  const snippets = snippetsByVersion[version];
  const snippet = snippets[activeTab];
  const meta = VERSION_META[version];

  const handleVersionChange = (v: UniswapVersion) => {
    setVersion(v);
    setActiveTab(0);
  };

  return (
    <section>
      <h2 className="text-2xl font-bold text-brown-700 mb-2">
        Solidity Implementation
      </h2>
      <VersionSelector value={version} onChange={handleVersionChange} />
      <p className="text-brown-400 mb-6 max-w-2xl">
        {versionDescriptions[version]}
      </p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-4">
        {snippets.map((s, i) => (
          <button
            key={s.label}
            onClick={() => setActiveTab(i)}
            className={`px-3 py-1.5 text-sm font-mono rounded-lg transition-colors ${
              i === activeTab
                ? `${meta.bgColor} text-cream-50`
                : "bg-cream-200 text-brown-500 hover:bg-cream-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Code block */}
      <div className="rounded-xl border border-cream-300 overflow-hidden">
        <Highlight
          theme={warmTheme}
          code={snippet.code}
          language="solidity"
        >
          {({ style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className="overflow-x-auto p-5 text-sm leading-relaxed font-mono"
              style={style}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  <span className="inline-block w-8 text-right mr-4 text-brown-300/50 select-none text-xs">
                    {i + 1}
                  </span>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>

        {/* Key Insight callout */}
        <div className="bg-gold-400/10 border-t border-cream-300 px-5 py-4">
          <div className="flex gap-2">
            <span className="text-gold-500 font-bold text-sm shrink-0">
              Key Insight
            </span>
            <p className="text-sm text-brown-500 leading-relaxed">
              {snippet.insight}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
