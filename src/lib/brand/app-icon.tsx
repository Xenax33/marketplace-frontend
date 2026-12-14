import { ImageResponse } from "next/og";

const pine = "#0d2219";
const forest = "#15803d";
const sprout = "#86d9a5";

export function renderAppIcon(size: number, { maskable = false } = {}) {
  const markSize = Math.round(size * (maskable ? 0.5 : 0.72));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: pine,
      }}
    >
      <svg width={markSize} height={markSize} viewBox="0 0 32 32">
        <path
          fill={forest}
          fillRule="evenodd"
          d="M27 5C15 5 6 11.5 6 22c0 2.4 1.2 4.6 3 5 11 0 18-9 18-22Zm-3.6 6.2a2.2 2.2 0 1 0-4.4 0 2.2 2.2 0 1 0 4.4 0Z"
        />
        <path
          stroke={sprout}
          strokeLinecap="round"
          strokeWidth="1.6"
          fill="none"
          d="M9 24.5 18.5 15"
        />
      </svg>
    </div>,
    { width: size, height: size },
  );
}
