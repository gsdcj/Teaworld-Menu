// TeaLoader.jsx - Animated SVG loader showing a teacup on a saucer filling with tea and rising steam
export default function TeaLoader({
  label = "Brewing menu...", // Optional caption below the teacup (pass null to hide)
  size = "md",               // "sm" (for thumbnail placeholders) | "md" (default) | "lg" (full screen)
}) {
  const dimensions = {
    sm: "w-10 h-10",
    md: "w-24 h-24",
    lg: "w-32 h-32",
  }[size] || "w-24 h-24";

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center select-none"
    >
      {/* Inline keyframes so it works out of the box without editing tailwind.config */}
      <style>{`
        @keyframes teaFillRise {
          0% {
            transform: translateY(34px);
          }
          65% {
            transform: translateY(0px);
          }
          85% {
            transform: translateY(0px);
          }
          100% {
            transform: translateY(34px);
          }
        }

        @keyframes teaWaveSlide {
          0% {
            transform: translateX(0px);
          }
          100% {
            transform: translateX(-28px);
          }
        }

        @keyframes steamFloat {
          0% {
            opacity: 0;
            transform: translateY(6px) scale(0.95);
          }
          40% {
            opacity: 0.85;
          }
          100% {
            opacity: 0;
            transform: translateY(-12px) scale(1.05);
          }
        }

        .tw-tea-fill {
          animation: teaFillRise 2.6s ease-in-out infinite;
        }

        .tw-tea-wave {
          animation: teaWaveSlide 1.4s linear infinite;
        }

        .tw-steam-1 {
          animation: steamFloat 2.1s ease-out infinite 0s;
        }

        .tw-steam-2 {
          animation: steamFloat 2.1s ease-out infinite 0.55s;
        }

        .tw-steam-3 {
          animation: steamFloat 2.1s ease-out infinite 1.1s;
        }
      `}</style>

      {/* Teacup on Saucer SVG */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={dimensions}
        aria-hidden="true"
      >
        <defs>
          {/* Clip path matching the inner cavity of the teacup */}
          <clipPath id="tw-cup-interior">
            <path d="M32 52 H82 V70 C82 85 71 95 57 95 C43 95 32 85 32 70 Z" />
          </clipPath>

          {/* Warm golden-amber brewed tea gradient */}
          <linearGradient id="tw-tea-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>

        {/* Three rising steam wisps above the cup */}
        <path
          className="tw-steam-1"
          d="M44 42 C41 36, 47 31, 44 24"
          stroke="#FBBF24"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          className="tw-steam-2"
          d="M57 40 C54 33, 60 27, 57 19"
          stroke="#FAF5F0"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          className="tw-steam-3"
          d="M70 42 C67 36, 73 31, 70 24"
          stroke="#FBBF24"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Animated golden tea liquid clipped inside the cup */}
        <g clipPath="url(#tw-cup-interior)">
          <g className="tw-tea-fill">
            {/* Wavy top surface + deep tea body */}
            <path
              className="tw-tea-wave"
              d="M24 58 Q31 54 38 58 T52 58 T66 58 T80 58 T94 58 T108 58 V102 H24 Z"
              fill="url(#tw-tea-gradient)"
            />
          </g>
        </g>

        {/* Cup handle on the right */}
        <path
          d="M84 57 H90 C96 57 100 61 100 67 C100 73 96 77 90 77 H83"
          stroke="#FAF5F0"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Cup outer body outline */}
        <path
          d="M30 50 H84 V70 C84 86.5 72 97 57 97 C42 97 30 86.5 30 70 Z"
          stroke="#FAF5F0"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Crimson brand stripe accent on cup */}
        <path
          d="M31.5 64 H82.5"
          stroke="#B91C1C"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Saucer plate beneath the cup */}
        <path
          d="M18 99 H96 C93 105 84 108 57 108 C30 108 21 105 18 99 Z"
          fill="#2A1914"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {label && (
        <p className="mt-2 text-xs font-semibold tracking-wide text-[#FBBF24]">
          {label}
        </p>
      )}
    </div>
  );
}

