/** Mask client id for display: first 6 + ... + last 4 */
export function maskClientId(clientId: string): string {
  if (clientId.length <= 12) return `${clientId.slice(0, 3)}…`;
  return `${clientId.slice(0, 6)}…${clientId.slice(-4)}`;
}

export function formatMoney(amount: string | number | undefined, currency?: string): string {
  if (amount === undefined || amount === "") return "—";
  const n = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  if (Number.isNaN(n)) return String(amount);
  const cur = currency ?? "";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: cur || "USD",
      currencyDisplay: "narrowSymbol",
    }).format(n);
  } catch {
    return `${n} ${cur}`.trim();
  }
}

export function pickTransactionRow(detail: Record<string, unknown>): {
  id: string;
  date: string;
  amount: string;
  currency: string;
  status: string;
  name: string;
} {
  const info = (detail.transaction_info ?? {}) as Record<string, unknown>;
  const id = String(info.transaction_id ?? info.paypal_reference_id ?? "—");
  const date = String(
    info.transaction_updated_date ?? info.transaction_initiation_date ?? "—",
  );
  const amt = info.transaction_amount;
  const currency = String(info.transaction_currency_code ?? info.fee_currency_code ?? "");
  let amountStr = "—";
  if (typeof amt === "object" && amt && "value" in amt) {
    amountStr = String((amt as { value?: string }).value ?? "—");
  } else if (typeof amt === "string" || typeof amt === "number") {
    amountStr = String(amt);
  }
  const status = String(info.transaction_status ?? "—");
  const name = String(
    info.transaction_subject ?? info.invoice_id ?? info.custom_field ?? "—",
  );
  return {
    id,
    date,
    amount: formatMoney(amountStr, currency || undefined),
    currency,
    status,
    name: name.slice(0, 48),
  };
}
