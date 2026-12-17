export const money = (value: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency", currency: "PHP", maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const shortDate = (value?: string | null) =>
  value ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("en-PH", {
    day: "2-digit", month: "short", year: "numeric",
  }) : "—";

export const numberValue = (value: FormDataEntryValue | null) =>
  Number(String(value ?? "0")) || 0;
