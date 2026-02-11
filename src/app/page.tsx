import { AmmChart } from "@/components/chart/AmmChart";
import { ArchitectureSection } from "@/components/architecture/ArchitectureSection";
import { CodeSnippets } from "@/components/code/CodeSnippets";
import { FlowDiagram } from "@/components/flow/FlowDiagram";

export default function Home() {
  return (
    <div className="min-h-screen bg-cream-50">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        {/* Hero */}
        <header className="mb-16">
          <p className="text-sm font-mono text-gold-500 font-semibold mb-2 tracking-wide uppercase">
            DeFi Fundamentals
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-brown-700 leading-tight mb-4">
            Automated Market Makers
          </h1>
          <p className="text-lg text-brown-400 max-w-2xl leading-relaxed">
            An interactive deep dive into the{" "}
            <span className="text-brown-600 font-semibold">x · y = k</span>{" "}
            constant product formula, Uniswap V2&apos;s contract architecture,
            and the Solidity that makes it all work.
          </p>
          <div className="flex gap-3 mt-6 flex-wrap">
            <Tag>Uniswap V2</Tag>
            <Tag>Constant Product</Tag>
            <Tag>Solidity</Tag>
            <Tag>DeFi</Tag>
          </div>
        </header>

        {/* Sections */}
        <div className="space-y-20">
          {/* 1. Interactive Chart */}
          <section>
            <h2 className="text-2xl font-bold text-brown-700 mb-2">
              The x · y = k Curve
            </h2>
            <p className="text-brown-400 mb-6 max-w-2xl">
              The constant product formula defines a hyperbola where every swap
              moves along the curve. Larger trades = more slippage. Drag to
              simulate a swap and see how reserves, price, and fees change in
              real time.
            </p>
            <AmmChart />
          </section>

          {/* 2. Architecture */}
          <ArchitectureSection />

          {/* 3. Code Snippets */}
          <CodeSnippets />

          {/* 4. Flow Diagram */}
          <FlowDiagram />
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-cream-300 text-center">
          <p className="text-sm text-brown-300">
            Built for learning. Reference:{" "}
            <a
              href="https://docs.uniswap.org/contracts/v2/overview"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brown-400 underline underline-offset-2 hover:text-brown-600"
            >
              Uniswap V2 Docs
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs font-mono bg-cream-200 text-brown-500 px-3 py-1 rounded-full">
      {children}
    </span>
  );
}
