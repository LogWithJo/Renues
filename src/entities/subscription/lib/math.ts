import type { BillingInterval, Currency, Subscription } from '@/shared/api/database.types';
export function monthlyCost(amount: number, interval: BillingInterval) { return interval === 'annual' ? amount / 12 : amount; }
export function lifetimeCost(subscription: Subscription, today = new Date()) { const start = new Date(subscription.start_date); const months = Math.max(1, (today.getFullYear() - start.getFullYear()) * 12 + today.getMonth() - start.getMonth() + 1); return monthlyCost(subscription.amount, subscription.billing_interval) * months; }
export function convertCurrency(amount: number, from: Currency, to: Currency, rate: number) { if (from === to) return amount; return from === 'USD' ? amount * rate : amount / rate; }
export function clampedBillingDate(year: number, month: number, day: number) { return new Date(year, month, Math.min(day, new Date(year, month + 1, 0).getDate())); }
export function cycleWindow(resetDay: number, today = new Date()) {
  let start = clampedBillingDate(today.getFullYear(), today.getMonth(), resetDay);
  if (today < start) {
    start = clampedBillingDate(today.getFullYear(), today.getMonth() - 1, resetDay);
  }
  const end = new Date(
    clampedBillingDate(start.getFullYear(), start.getMonth() + 1, resetDay),
  );
  end.setDate(end.getDate() - 1);
  return { start, end };
}
export function nextPayment(subscription: Subscription, today = new Date()) { const month = today.getMonth() + (today.getDate() >= subscription.billing_day ? 1 : 0); const date = clampedBillingDate(today.getFullYear(), month, subscription.billing_day); if (subscription.billing_interval === 'annual') { const start = new Date(subscription.start_date); date.setMonth(start.getMonth()); if (date <= today) date.setFullYear(date.getFullYear() + 1); } return date; }
