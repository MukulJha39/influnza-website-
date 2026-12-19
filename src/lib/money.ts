/** Money helpers. The API stores every amount as integer paise (₹1 = 100 paise). */

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** 250000 → "₹2,500" */
export function formatPaise(paise: number): string {
  return inr.format(paise / 100);
}

/**
 * Parses a rupee amount typed by a person ("2,500", "2500.50", "₹ 999") into
 * integer paise without floating-point rounding. Returns null when invalid.
 */
export function rupeesToPaise(input: string): number | null {
  const cleaned = input.replace(/[₹,\s]/g, '');
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

/** 250050 → "2500.50", 250000 → "2500" (for pre-filling inputs) */
export function paiseToRupeesInput(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const rest = paise % 100;
  return rest ? `${rupees}.${String(rest).padStart(2, '0')}` : String(rupees);
}
