const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const relativeTimeFormat = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

const relativeTimeUnits: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

export function formatPrice(price: string) {
  return priceFormat.format(Number(price));
}

export function formatRelativeTime(isoDate: string, now = Date.now()) {
  const secondsAgo = Math.round((now - new Date(isoDate).getTime()) / 1000);

  for (const [unit, secondsInUnit] of relativeTimeUnits) {
    if (secondsAgo >= secondsInUnit) {
      return relativeTimeFormat.format(
        -Math.floor(secondsAgo / secondsInUnit),
        unit,
      );
    }
  }

  return "just now";
}

export const conditionLabels = { new: "New", used: "Used" } as const;
