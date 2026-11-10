const currencyFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const numberFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" });

export function formatPrice(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${numberFormatter.format(bytes / 1024)} Ko`;
  return `${numberFormatter.format(bytes / (1024 * 1024))} Mo`;
}

export function formatDimensions(x: number, y: number, z: number): string {
  return `${formatNumber(x)} × ${formatNumber(y)} × ${formatNumber(z)} mm`;
}
