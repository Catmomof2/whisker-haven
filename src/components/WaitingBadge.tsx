import { daysWaiting, waitingLabel } from "@/lib/spotlight";

/** "Waiting 194 days" pill; stronger styling once a cat passes 90 days. */
export function WaitingBadge({
  intakeDate,
  days,
}: {
  intakeDate?: string | null;
  days?: number | null;
}) {
  const d = days !== undefined ? days : daysWaiting(intakeDate);
  const label = waitingLabel(d);
  if (!label || d == null) return null;
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${
        d >= 90 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
      }`}
    >
      {label}
    </span>
  );
}
