import { useId } from "react";

// فانوس كرسمة SVG: لونه بيتغيّر، وبيلبس قبعة ونضارة من المتجر
export default function FanousAvatar({
  colors = ["#fff1a8", "#FFC928", "#d98a00"],
  hat,
  glasses,
  wave = false,
  float = true,
  className = "",
}: {
  colors?: [string, string, string];
  hat?: string;
  glasses?: string;
  wave?: boolean;
  float?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div
      className={`${/\babsolute\b/.test(className) ? "" : "relative"} [container-type:inline-size] ${className}`}
      aria-hidden
    >
      <div className={float ? "fanous-float" : ""}>
        <svg viewBox="0 0 300 340" className="block w-full overflow-visible">
          <defs>
            <radialGradient id={`g${id}`}>
              <stop offset="0" stopColor="#ffd250" stopOpacity=".55" />
              <stop offset="1" stopColor="#ffd250" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={colors[0]} />
              <stop offset=".45" stopColor={colors[1]} />
              <stop offset="1" stopColor={colors[2]} />
            </linearGradient>
            <linearGradient id={`c${id}`} x1="0" x2="1">
              <stop offset="0" stopColor="#b87400" />
              <stop offset=".5" stopColor="#ffd34d" />
              <stop offset="1" stopColor="#a86600" />
            </linearGradient>
          </defs>
          <circle cx="150" cy="190" r="150" fill={`url(#g${id})`} />
          <circle
            cx="150"
            cy="52"
            r="16"
            fill="none"
            stroke="#c08410"
            strokeWidth="7"
          />
          <path d="M120 68Q150 40 180 68L212 98H88Z" fill={`url(#c${id})`} />
          <rect
            x="76"
            y="92"
            width="148"
            height="18"
            rx="4"
            fill={`url(#c${id})`}
          />
          {/* الدراعات */}
          <g transform="translate(72 200) rotate(-17)">
            <path
              d="M0 0Q-30-10-42-40"
              stroke={colors[2]}
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="-44" cy="-46" r="15" fill={colors[1]} />
          </g>
          <g transform="translate(228 200) rotate(17)">
            <g className={wave ? "fanous-wave" : ""}>
              <path
                d="M0 0Q30-10 42-40"
                stroke={colors[2]}
                strokeWidth="16"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="44" cy="-46" r="15" fill={colors[1]} />
            </g>
          </g>
          <path
            d="M90 108C52 150 52 250 92 282H208C248 250 248 150 210 108Z"
            fill={`url(#b${id})`}
            stroke={colors[2]}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="106"
            cy="170"
            rx="10"
            ry="38"
            fill="#fff"
            opacity=".35"
            transform="rotate(-9 106 170)"
          />
          <rect
            x="84"
            y="278"
            width="132"
            height="18"
            rx="4"
            fill={`url(#c${id})`}
          />
          <path d="M110 296H190L176 314H124Z" fill={`url(#c${id})`} />
          {/* العينين بترمش */}
          {[120, 180].map((x) => (
            <g key={x} className="fanous-eye">
              <ellipse cx={x} cy="176" rx="17" ry="21" fill="#fff" />
              <circle cx={x + 2} cy="179" r="13" fill="#3b2a6b" />
              <circle cx={x + 2} cy="180" r="7" fill="#120a2a" />
              <circle cx={x + 7} cy="173" r="4.5" fill="#fff" />
              <circle cx={x - 2} cy="184" r="2" fill="#fff" />
            </g>
          ))}
          <ellipse
            cx="100"
            cy="208"
            rx="14"
            ry="9"
            fill="#ff6e82"
            opacity=".55"
          />
          <ellipse
            cx="200"
            cy="208"
            rx="14"
            ry="9"
            fill="#ff6e82"
            opacity=".55"
          />
          <path d="M128 212Q150 240 172 212Q150 220 128 212Z" fill="#7a1f2b" />
          <ellipse cx="150" cy="224" rx="8" ry="4" fill="#ff7a8a" />
        </svg>
        {hat && (
          <span className="absolute left-1/2 top-[-9%] -translate-x-1/2 text-[34cqw] leading-none drop-shadow-[0_4px_4px_rgb(0_0_0/.3)]">
            {hat}
          </span>
        )}
        {glasses && (
          <span className="absolute left-1/2 top-[40%] -translate-x-1/2 text-[30cqw] leading-none">
            {glasses}
          </span>
        )}
      </div>
    </div>
  );
}
