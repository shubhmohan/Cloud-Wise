const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function formatINR(value: number): string {
  return `₹${inr.format(Math.round(value * 100) / 100)}`;
}

export function formatNumber(value: number): string {
  return inr.format(value);
}
