import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number | React.ReactNode;
  description?: string;
  icon?: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  isLoading?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  trendLabel,
  isLoading,
  className,
}: StatCardProps) {
  const TrendIcon =
    trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;

  return (
    <Card
      className={cn(
        "group relative overflow-hidden border-border/70 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className,
      )}
    >
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary/70 via-primary/20 to-transparent" />
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <CardTitle className="pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {title}
        </CardTitle>
        {icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/8 text-primary ring-1 ring-primary/10 transition-colors group-hover:bg-primary/12">
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent className="pb-5">
        {isLoading ? (
          <>
            <Skeleton className="mb-2 h-8 w-28" />
            <Skeleton className="h-3 w-36" />
          </>
        ) : (
          <>
            <div className="text-[26px] font-semibold tracking-[-0.04em] tabular-nums text-foreground">
              {value ?? "—"}
            </div>
            <div className="mt-2 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1">
              {trendLabel && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-[11px] font-semibold",
                    trend === "up" && "text-emerald-700 dark:text-emerald-400",
                    trend === "down" && "text-rose-700 dark:text-rose-400",
                    trend === "neutral" && "text-muted-foreground",
                  )}
                >
                  <TrendIcon className="h-3.5 w-3.5" />
                  {trendLabel}
                </span>
              )}
              {description && (
                <p className="text-[11px] leading-4 text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
