import { Card } from "./ui";

export default function StatCard({ label, value, icon: Icon, tone = "default" }) {
  const toneClass =
    tone === "danger" ? "text-danger" : tone === "warning" ? "text-warning" : "text-ink";

  return (
    <Card className="flex flex-col justify-between p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[28px] font-bold leading-none tracking-tight text-ink">{value}</span>
        {Icon && (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-bg text-primary">
            <Icon size={16} />
          </span>
        )}
      </div>
      <p className={`mt-3 text-[13px] font-medium ${toneClass}`}>{label}</p>
    </Card>
  );
}
