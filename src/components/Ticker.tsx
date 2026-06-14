import { motion } from "motion/react";
import { Sparkles, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { RankChange } from "../types";

interface TickerProps {
  bulletins: string[];
  changes: RankChange[];
}

export default function Ticker({ bulletins, changes }: TickerProps) {
  // Combine bulletins with recent ranking shifting triggers
  const items = [
    ...bulletins,
    ...changes.map(
      (c) =>
        `[RANK SHIFT] ${c.companyName} shifted ${c.direction === "up" ? "▲" : "▼"} ${c.difference} spot(s) to #${c.newRank} following: "${c.triggerEvent}"`
    ),
  ];

  if (items.length === 0) {
    items.push(
      "Loading active telemetry feeds...",
      "Connecting to deep-space orbital systems...",
      "Valuations updated as of June 2026. Private pricing sourced from audited SEC Form D files."
    );
  }

  return (
    <div id="ticker-section" className="w-full bg-[#080808] border-b border-[#222] py-2.5 overflow-hidden flex items-center relative select-none">
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#080808] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#080808] to-transparent z-10 pointer-events-none" />
      
      {/* Ticker Title Badge */}
      <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 font-mono text-[10px] tracking-wider rounded uppercase font-semibold h-5 ml-4 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.1)]">
        <Sparkles className="w-3 h-3 animate-pulse" />
        Live Telemetry
      </div>

      {/* Marquee Animation Containers */}
      <div className="flex w-full overflow-hidden whitespace-nowrap mask-horizontal ml-4">
        <motion.div
          animate={{ x: [0, -1035] }}
          transition={{
            repeat: Infinity,
            ease: "linear",
            duration: 40,
          }}
          className="flex gap-12 text-xs font-mono text-gray-400 shrink-0 pr-12 items-center"
        >
          {items.map((item, id) => (
            <div key={`msg-1-${id}`} className="flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_4px_rgba(99,102,241,0.8)]" />
              <p className="tracking-wide">
                {item.includes("[RANK SHIFT]") ? (
                  <span className="flex items-center gap-1.5">
                    <span className="text-gray-300 font-sans font-semibold">Rank Shift:</span>
                    <span className={item.includes("▲") ? "text-emerald-400 font-semibold" : "text-rose-450 font-semibold"}>
                      {item.split("[RANK SHIFT]")[1]}
                    </span>
                  </span>
                ) : (
                  <span>{item}</span>
                )}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Duplicate to build continuous infinite loop marquee */}
        <motion.div
          animate={{ x: [0, -1035] }}
          transition={{
            repeat: Infinity,
            ease: "linear",
            duration: 40,
          }}
          className="flex gap-12 text-xs font-mono text-gray-400 shrink-0 pr-12 items-center"
          aria-hidden="true"
        >
          {items.map((item, id) => (
            <div key={`msg-2-${id}`} className="flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_4px_rgba(99,102,241,0.8)]" />
              <p className="tracking-wide">
                {item.includes("[RANK SHIFT]") ? (
                  <span className="flex items-center gap-1.5">
                    <span className="text-gray-300 font-sans font-semibold">Rank Shift:</span>
                    <span className={item.includes("▲") ? "text-emerald-400 font-semibold" : "text-rose-455 font-semibold"}>
                      {item.split("[RANK SHIFT]")[1]}
                    </span>
                  </span>
                ) : (
                  <span>{item}</span>
                )}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
