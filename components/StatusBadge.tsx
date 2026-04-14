const STYLES: Record<string, string> = {
  PENDING: "bg-sand-100 text-sand-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  SCHEDULED: "bg-indigo-50 text-indigo-700",
  IN_TRANSIT: "bg-amber-50 text-amber-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-ink-100 text-ink-600 line-through",
};

const LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SCHEDULED: "Scheduled",
  IN_TRANSIT: "In transit",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default function StatusBadge({ status }: { status: string }) {
  const cls = STYLES[status] ?? "bg-ink-100 text-ink-600";
  const label = LABELS[status] ?? status;
  return <span className={`chip ${cls}`}>{label}</span>;
}
