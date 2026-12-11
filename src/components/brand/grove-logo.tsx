import type { SVGProps } from "react";

export function GroveLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <path
        className="fill-forest"
        fillRule="evenodd"
        d="M27 5C15 5 6 11.5 6 22c0 2.4 1.2 4.6 3 5 11 0 18-9 18-22Zm-3.6 6.2a2.2 2.2 0 1 0-4.4 0 2.2 2.2 0 1 0 4.4 0Z"
      />
      <path
        className="stroke-sprout"
        strokeLinecap="round"
        strokeWidth="1.6"
        fill="none"
        d="M9 24.5 18.5 15"
      />
    </svg>
  );
}
