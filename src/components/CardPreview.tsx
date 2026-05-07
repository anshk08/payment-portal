"use client";

import { detectCardType } from "@/utils/cardFormatter";
import type { CardType } from "@/types/payment";

interface CardPreviewProps {
  cardholder: string;
  cardNumber: string;
  expiry: string;
}

const cardConfig: Record<
  CardType,
  { gradient: string; shine: string; logo: React.ReactNode; pattern: string }
> = {
  visa: {
    gradient: "from-[#1a1f71] via-[#2563eb] to-[#1e40af]",
    shine: "from-white/20 via-white/5 to-transparent",
    pattern: "opacity-10",
    logo: (
      <span
        style={{
          fontFamily: "serif",
          fontStyle: "italic",
          fontWeight: 900,
          fontSize: "1.5rem",
          letterSpacing: "-0.05em",
          color: "white",
        }}
      >
        VISA
      </span>
    ),
  },
  mastercard: {
    gradient: "from-[#1a1a2e] via-[#16213e] to-[#0f3460]",
    shine: "from-white/15 via-white/5 to-transparent",
    pattern: "opacity-10",
    logo: (
      <div className="flex items-center gap-0.5">
        <div className="w-7 h-7 rounded-full bg-[#eb001b] opacity-90" />
        <div className="w-7 h-7 rounded-full bg-[#f79e1b] opacity-90 -ml-3" />
      </div>
    ),
  },
  amex: {
    gradient: "from-[#007b5e] via-[#00a86b] to-[#00c07f]",
    shine: "from-white/25 via-white/5 to-transparent",
    pattern: "opacity-10",
    logo: (
      <span
        style={{
          fontFamily: "sans-serif",
          fontWeight: 800,
          fontSize: "0.65rem",
          letterSpacing: "0.15em",
          color: "white",
          opacity: 0.9,
        }}
      >
        AMERICAN EXPRESS
      </span>
    ),
  },
  unknown: {
    gradient: "from-[#1c1c1e] via-[#2c2c2e] to-[#3a3a3c]",
    shine: "from-white/10 via-white/5 to-transparent",
    pattern: "opacity-5",
    logo: null,
  },
};

const formatDisplayNumber = (cardNumber: string): string[] => {
  const raw = cardNumber.replace(/\s/g, "");
  const groups = [];
  for (let i = 0; i < 4; i++) {
    const chunk = raw.slice(i * 4, i * 4 + 4);
    groups.push(chunk.padEnd(4, "•"));
  }
  return groups;
};

export default function CardPreview({
  cardholder,
  cardNumber,
  expiry,
}: CardPreviewProps) {
  const cardType = detectCardType(cardNumber);
  const config = cardConfig[cardType];
  const groups = formatDisplayNumber(cardNumber);
  const displayExpiry = expiry || "MM/YY";
  const displayName = cardholder || "CARDHOLDER NAME";

  return (
    <div
      className={`relative w-full max-w-sm aspect-video rounded-2xl bg-linear-to-br ${config.gradient} p-6 flex flex-col justify-between text-white shadow-2xl overflow-hidden select-none`}
      style={{
        boxShadow:
          "0 25px 60px -10px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08) inset",
      }}
    >
      {/* Shine overlay */}
      <div
        className={`absolute inset-0 bg-linear-to-br ${config.shine} pointer-events-none`}
      />

      {/* Circular glow blobs */}
      <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-8 w-56 h-56 rounded-full bg-black/20 blur-3xl pointer-events-none" />

      {/* Subtle grid pattern */}
      <div
        className={`absolute inset-0 pointer-events-none ${config.pattern}`}
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Top row */}
      <div className="relative flex justify-between items-start">
        {/* NFC icon */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          className="opacity-60 mt-0.5"
        >
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
            stroke="white"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M8.5 8.5c.83-.83 2-1.33 3.5-1.33s2.67.5 3.5 1.33"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M10 10c.5-.5 1.2-.83 2-.83s1.5.33 2 .83"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="13" r="1" fill="white" />
        </svg>

        {/* Logo */}
        <div className="flex items-center">{config.logo}</div>
      </div>

      {/* Chip + card number */}
      <div className="relative flex flex-col gap-3">
        {/* EMV chip */}
        <div
          className="w-10 h-7 rounded-md bg-linear-to-br from-yellow-200 to-yellow-400 flex items-center justify-center"
          style={{
            boxShadow:
              "inset 0 1px 2px rgba(255,255,255,0.6), 0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          <div className="w-6 h-4 rounded-sm border border-yellow-600/40 grid grid-cols-3 gap-px p-0.5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-yellow-600/30 rounded-[1px]" />
            ))}
          </div>
        </div>

        {/* Card number */}
        <div className="flex gap-3 items-center">
          {groups.map((group, i) => (
            <span
              key={i}
              className="font-mono text-base tracking-widest text-white/90"
              style={{
                textShadow: "0 1px 3px rgba(0,0,0,0.4)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {group}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom row */}
      <div className="relative flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/50 font-medium">
            Card Holder
          </p>
          <p
            className="text-sm font-semibold uppercase tracking-wider text-white truncate max-w-45"
            style={{ textShadow: "0 1px 3px rgba(0,0,0,0.4)" }}
          >
            {displayName}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/50 font-medium">
            Expires
          </p>
          <p
            className="text-sm font-mono text-white/90"
            style={{ textShadow: "0 1px 3px rgba(0,0,0,0.4)" }}
          >
            {displayExpiry}
          </p>
        </div>
      </div>
    </div>
  );
}
