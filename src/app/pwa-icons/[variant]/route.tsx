import { renderAppIcon } from "@/lib/brand/app-icon";

const variants = {
  "icon-192.png": { size: 192, maskable: false },
  "icon-512.png": { size: 512, maskable: false },
  "maskable-512.png": { size: 512, maskable: true },
} as const;

type Variant = keyof typeof variants;

function isVariant(value: string): value is Variant {
  return value in variants;
}

export function generateStaticParams() {
  return Object.keys(variants).map((variant) => ({ variant }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/pwa-icons/[variant]">,
) {
  const { variant } = await params;

  if (!isVariant(variant)) {
    return new Response("Not found", { status: 404 });
  }

  const { size, maskable } = variants[variant];

  return renderAppIcon(size, { maskable });
}
