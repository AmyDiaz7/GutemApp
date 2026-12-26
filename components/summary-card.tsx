import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

export function SummaryCard({
  title,
  value,
  detail,
  icon,
  color,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <Card className="rounded-2xl py-0 shadow-sm">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 truncate text-2xl font-semibold tabular-nums">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className={`rounded-xl p-2.5 ${color}`} aria-hidden="true">
          {icon}
        </span>
      </CardContent>
    </Card>
  );
}
