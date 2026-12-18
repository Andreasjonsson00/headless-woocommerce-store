export function formatPrice(amount, currency, fallback = "—") {
  if (amount === undefined || amount === null || amount === "") return fallback;

  const value = Number(amount) / 10 ** Number(currency?.currency_minor_unit ?? 2);

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: currency?.currency_code ?? "SEK",
    maximumFractionDigits: 0,
  }).format(value);
}
