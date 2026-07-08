import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = "teal"
}: {
  label: string;
  value: string;
  helper: string;
  icon: React.ElementType;
  tone?: "teal" | "amber" | "slate" | "rose";
}) {
  const tones = {
    teal: "bg-primary/10 text-primary",
    amber: "bg-amber-100 text-amber-700",
    slate: "bg-slate-100 text-slate-700",
    rose: "bg-rose-100 text-rose-700"
  };
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
          <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tones[tone]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary">
          <ArrowUpRight className="h-3.5 w-3.5" />
          {helper}
        </div>
      </CardContent>
    </Card>
  );
}

