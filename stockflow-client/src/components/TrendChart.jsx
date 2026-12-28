import { Card, CardHeader } from "./ui";

// Builds the last 7 days from real transaction records (no placeholder figures).
function buildDays(transactions) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 86400000);
    days.push({
      key: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      inUnits: 0,
      outUnits: 0,
    });
  }

  const byKey = Object.fromEntries(days.map((day) => [day.key, day]));
  for (const tx of transactions || []) {
    const key = new Date(tx.createdAt).toISOString().slice(0, 10);
    const day = byKey[key];
    if (!day) continue;
    if (tx.type === "Stock In" || tx.type === "Return") day.inUnits += Number(tx.quantity) || 0;
    else if (tx.type === "Stock Out") day.outUnits += Number(tx.quantity) || 0;
    else if (tx.type === "Adjustment" && tx.newQuantity > tx.previousQuantity) {
      day.inUnits += Number(tx.quantity) || 0;
    } else if (tx.type === "Adjustment") {
      day.outUnits += Number(tx.quantity) || 0;
    }
  }
  return days;
}

export default function TrendChart({ transactions }) {
  const days = buildDays(transactions);
  const max = Math.max(1, ...days.flatMap((d) => [d.inUnits, d.outUnits]));

  return (
    <Card>
      <CardHeader
        title="Inventory trends"
        subtitle="Units in (orange) and out (grey), by day"
        action={
          <div className="flex items-center gap-3 text-[11px] text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-primary" /> In
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-[#d8d4d0]" /> Out
            </span>
          </div>
        }
      />
      <div className="flex h-48 items-end justify-between gap-2 px-4 pb-3 pt-6 sm:gap-4">
        {days.map((day) => (
          <div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <div className="flex h-full w-full items-end justify-center gap-1">
              <div
                title={`${day.label}: ${day.inUnits} in`}
                className="w-1/3 max-w-[14px] rounded-t bg-primary transition-all"
                style={{ height: `${Math.max(day.inUnits ? 4 : 0, (day.inUnits / max) * 100)}%` }}
              />
              <div
                title={`${day.label}: ${day.outUnits} out`}
                className="w-1/3 max-w-[14px] rounded-t bg-[#d8d4d0] transition-all"
                style={{ height: `${Math.max(day.outUnits ? 4 : 0, (day.outUnits / max) * 100)}%` }}
              />
            </div>
            <span className="whitespace-nowrap text-[10px] text-muted">{day.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
