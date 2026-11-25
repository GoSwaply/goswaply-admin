"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  Bitcoin,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Gift,
  RefreshCw,
  ScanFace,
  ShieldAlert,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { adminApi } from "@/lib/api/admin-api";
import { QueryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DateTime } from "@/components/common/DateTime";
import { ErrorState } from "@/components/common/ErrorState";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, formatNumber, formatStatusLabel } from "@/lib/formatters";
import type { DashboardAnalytics } from "@/types";

type Period = 7 | 30 | 90;

const CHART_COLORS = [
  "#2563eb",
  "#0f9f88",
  "#f59e0b",
  "#8b5cf6",
  "#ea580c",
  "#db2777",
  "#0891b2",
  "#65a30d",
  "#4f46e5",
  "#64748b",
];

const tooltipStyle = {
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  backgroundColor: "hsl(var(--card))",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.12)",
  fontSize: 12,
};

function compactMoney(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function changeLabel(change: number | null) {
  if (change === null) return "No previous activity";
  if (change === 0) return "No change vs prior period";
  return `${change > 0 ? "+" : ""}${change.toFixed(1)}% vs prior period`;
}

function changeTrend(change: number | null): "up" | "down" | "neutral" {
  if (change === null || change === 0) return "neutral";
  return change > 0 ? "up" : "down";
}

function chartDate(value: string) {
  return format(parseISO(value), "dd MMM");
}

function MetricSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-3 w-36" />
    </div>
  );
}

function AnalyticsCharts({
  analytics,
  isLoading,
  error,
  onRetry,
}: {
  analytics?: DashboardAnalytics;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        <Skeleton className="h-[370px] rounded-2xl" />
        <Skeleton className="h-[370px] rounded-2xl" />
        <Skeleton className="h-[320px] rounded-2xl xl:col-span-2" />
      </div>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={onRetry} title="Analytics unavailable" />;
  }

  if (!analytics) return null;

  const hasVolume = analytics.series.some((point) => point.volume > 0);
  const hasActivity = analytics.series.some(
    (point) => point.successfulTransactions > 0 || point.newUsers > 0,
  );
  const totalTypeCount = analytics.transactionTypes.reduce(
    (total, item) => total + item.count,
    0,
  );

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
      <Card className="overflow-hidden border-border/70 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                <CircleDollarSign className="h-4 w-4" />
              </span>
              Successful transaction volume
            </CardTitle>
            <CardDescription className="mt-2">
              Gross value of completed transactions; this is not platform revenue.
            </CardDescription>
          </div>
          <span className="hidden rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 text-[10px] font-medium text-muted-foreground sm:inline-flex">
            NGN
          </span>
        </CardHeader>
        <CardContent>
          {hasVolume ? (
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboardVolumeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.24} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0.015} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={chartDate}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={28}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                  />
                  <YAxis
                    tickFormatter={compactMoney}
                    tickLine={false}
                    axisLine={false}
                    width={76}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={(label) => format(parseISO(String(label)), "PPP")}
                    formatter={(value) => [formatMoney(Number(value)), "Successful volume"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="volume"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#dashboardVolumeFill)"
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              className="border-0 bg-transparent py-10"
              title="No completed volume in this period"
              description="Successful transaction values will appear here as activity is recorded."
              icon={<CircleDollarSign className="h-6 w-6" />}
            />
          )}
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600">
              <Activity className="h-4 w-4" />
            </span>
            Transaction mix
          </CardTitle>
          <CardDescription>Completed transactions by product line.</CardDescription>
        </CardHeader>
        <CardContent>
          {totalTypeCount > 0 ? (
            <>
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.transactionTypes}
                      dataKey="count"
                      nameKey="type"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {analytics.transactionTypes.map((item, index) => (
                        <Cell
                          key={item.type}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => [
                        `${formatNumber(Number(value))} transactions`,
                        formatStatusLabel(String(name)),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 max-h-36 space-y-2 overflow-y-auto pr-1">
                {analytics.transactionTypes.map((item, index) => (
                  <div key={item.type} className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      />
                      <span className="truncate">{formatStatusLabel(item.type)}</span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-foreground">
                      {formatNumber(item.count)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              className="border-0 bg-transparent py-10"
              title="No transaction mix yet"
              description="Product activity will be grouped here."
              icon={<Activity className="h-6 w-6" />}
            />
          )}
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/70 shadow-sm xl:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <UserPlus className="h-4 w-4" />
            </span>
            Daily activity & customer growth
          </CardTitle>
          <CardDescription>
            Successful transactions and new customer registrations by day.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasActivity ? (
            <div className="h-[270px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={analytics.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={chartDate}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={28}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={(label) => format(parseISO(String(label)), "PPP")}
                    formatter={(value, name) => [
                      formatNumber(Number(value)),
                      name === "successfulTransactions" ? "Successful transactions" : "New users",
                    ]}
                  />
                  <Bar
                    dataKey="newUsers"
                    name="New users"
                    fill="#0f9f88"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                  />
                  <Area
                    type="monotone"
                    dataKey="successfulTransactions"
                    name="Successful transactions"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="transparent"
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              className="border-0 bg-transparent py-10"
              title="No daily activity yet"
              description="New customers and successful transactions will be plotted as they arrive."
              icon={<UserPlus className="h-6 w-6" />}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  const [days, setDays] = useState<Period>(30);
  const overviewQuery = useQuery({
    queryKey: QueryKeys.overview(),
    queryFn: adminApi.overview,
    refetchInterval: 60_000,
  });
  const analyticsQuery = useQuery({
    queryKey: QueryKeys.dashboardAnalytics(days),
    queryFn: () => adminApi.dashboardAnalytics(days),
    refetchInterval: 60_000,
  });
  const healthQuery = useQuery({
    queryKey: QueryKeys.gatewayHealth(),
    queryFn: adminApi.gatewayHealth,
    refetchInterval: 30_000,
  });
  const treasuryQuery = useQuery({
    queryKey: QueryKeys.treasury(),
    queryFn: adminApi.getTreasury,
    refetchInterval: 60_000,
  });
  const recentTransactionsQuery = useQuery({
    queryKey: QueryKeys.transactions({ page: 1, limit: 8 }),
    queryFn: () => adminApi.listTransactions({ page: 1, limit: 8 }),
    refetchInterval: 60_000,
  });

  const analytics = analyticsQuery.data;
  const summary = analytics?.summary;
  const health = healthQuery.data ?? [];
  const downCount = health.filter((gateway) => gateway.status === "DOWN").length;
  const totalGateways = health.length;
  const recentTransactions = recentTransactionsQuery.data?.data ?? [];
  const isRefreshing =
    overviewQuery.isFetching ||
    analyticsQuery.isFetching ||
    healthQuery.isFetching ||
    treasuryQuery.isFetching ||
    recentTransactionsQuery.isFetching;

  const refreshDashboard = () => {
    void Promise.all([
      overviewQuery.refetch(),
      analyticsQuery.refetch(),
      healthQuery.refetch(),
      treasuryQuery.refetch(),
      recentTransactionsQuery.refetch(),
    ]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Business overview"
        description="A live view of customer growth, transaction performance, revenue signals, and operational work."
        actions={
          <>
            <Select
              value={String(days)}
              onValueChange={(value) => {
                if (value === "7") setDays(7);
                else if (value === "30") setDays(30);
                else if (value === "90") setDays(90);
              }}
            >
              <SelectTrigger className="h-10 w-full rounded-xl bg-card sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              className="h-10 rounded-xl bg-card"
              onClick={refreshDashboard}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </>
        }
      />

      {(overviewQuery.isError || treasuryQuery.isError || healthQuery.isError) && (
        <div className="grid gap-3 lg:grid-cols-2">
          {overviewQuery.isError && (
            <ErrorState
              error={overviewQuery.error}
              onRetry={() => void overviewQuery.refetch()}
              title="Overview metrics unavailable"
            />
          )}
          {treasuryQuery.isError && (
            <ErrorState
              error={treasuryQuery.error}
              onRetry={() => void treasuryQuery.refetch()}
              title="Wallet totals unavailable"
            />
          )}
          {healthQuery.isError && (
            <ErrorState
              error={healthQuery.error}
              onRetry={() => void healthQuery.refetch()}
              title="Gateway status unavailable"
            />
          )}
        </div>
      )}

      <section aria-label="Business performance metrics">
        {overviewQuery.isLoading || analyticsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <MetricSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <StatCard
              title="Total users"
              value={formatNumber(overviewQuery.data?.totalUsers)}
              description="Registered customers"
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              title="New users"
              value={formatNumber(summary?.newUsers)}
              description="During selected period"
              trend={changeTrend(summary?.newUsersChangePercent ?? null)}
              trendLabel={changeLabel(summary?.newUsersChangePercent ?? null)}
              icon={<UserPlus className="h-4 w-4" />}
            />
            <StatCard
              title="Successful transactions"
              value={formatNumber(summary?.successfulTransactions)}
              description="Completed in selected period"
              trend={changeTrend(summary?.successfulTransactionsChangePercent ?? null)}
              trendLabel={changeLabel(summary?.successfulTransactionsChangePercent ?? null)}
              icon={<CheckCircle2 className="h-4 w-4" />}
            />
            <StatCard
              title="Transaction volume"
              value={formatMoney(summary?.transactionVolume)}
              description="Gross successful transaction value"
              trend={changeTrend(summary?.transactionVolumeChangePercent ?? null)}
              trendLabel={changeLabel(summary?.transactionVolumeChangePercent ?? null)}
              icon={<ArrowLeftRight className="h-4 w-4" />}
            />
            <StatCard
              title="Estimated VAS profit"
              value={formatMoney(summary?.estimatedVasProfit)}
              description="Recorded VAS margin; not total revenue"
              trend={changeTrend(summary?.estimatedVasProfitChangePercent ?? null)}
              trendLabel={changeLabel(summary?.estimatedVasProfitChangePercent ?? null)}
              icon={<CircleDollarSign className="h-4 w-4" />}
            />
            <StatCard
              title="Success rate"
              value={
                analyticsQuery.isError
                  ? "—"
                  : `${(summary?.successRate ?? 0).toFixed(1)}%`
              }
              description="Of settled successful or failed attempts"
              icon={<Activity className="h-4 w-4" />}
            />
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <p>
          {analytics
            ? `${format(parseISO(analytics.from), "dd MMM yyyy")} – ${format(parseISO(analytics.to), "dd MMM yyyy")}`
            : `Selected period: ${days} days`}
          {" · "}Compared with the preceding {days} days
        </p>
        <p>Data refreshes automatically every minute.</p>
      </div>

      <AnalyticsCharts
        analytics={analytics}
        isLoading={analyticsQuery.isLoading}
        error={analyticsQuery.error}
        onRetry={() => void analyticsQuery.refetch()}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.85fr)]">
        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                  <Clock3 className="h-4 w-4" />
                </span>
                Recent transactions
              </CardTitle>
              <CardDescription className="mt-2">
                Latest platform activity across all transaction types.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 rounded-lg" asChild>
              <Link href="/transactions">
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentTransactionsQuery.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-10 w-full" />
                ))}
              </div>
            ) : recentTransactionsQuery.isError ? (
              <ErrorState
                error={recentTransactionsQuery.error}
                onRetry={() => void recentTransactionsQuery.refetch()}
                title="Recent transactions unavailable"
              />
            ) : recentTransactions.length === 0 ? (
              <EmptyState
                title="No transactions yet"
                description="Recent transactions will appear here when activity is recorded."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr>
                      <th className="px-3 py-3 text-left">Reference</th>
                      <th className="px-3 py-3 text-left">Product</th>
                      <th className="px-3 py-3 text-left">Status</th>
                      <th className="px-3 py-3 text-right">Amount</th>
                      <th className="px-3 py-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {recentTransactions.slice(0, 8).map((transaction) => (
                      <tr key={transaction.id}>
                        <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                          {transaction.reference.slice(0, 14)}
                          {transaction.reference.length > 14 ? "…" : ""}
                        </td>
                        <td className="px-3 py-3 font-medium">
                          {formatStatusLabel(transaction.type)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={transaction.status} />
                        </td>
                        <td className="px-3 py-3 text-right font-medium tabular-nums">
                          {formatMoney(transaction.amount)}
                        </td>
                        <td className="px-3 py-3 text-right text-xs text-muted-foreground">
                          <DateTime value={transaction.createdAt} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card className="border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                  <ShieldAlert className="h-4 w-4" />
                </span>
                Operations queue
              </CardTitle>
              <CardDescription>Items that may need administrator attention.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                {
                  label: "Pending KYC reviews",
                  count: overviewQuery.data?.pendingKycSubmissions,
                  href: "/kyc",
                  icon: <ScanFace className="h-4 w-4" />,
                  color: "text-violet-600 bg-violet-500/10",
                },
                {
                  label: "Pending gift-card reviews",
                  count: overviewQuery.data?.pendingGiftCardRequests,
                  href: "/exchange/gift-cards",
                  icon: <Gift className="h-4 w-4" />,
                  color: "text-emerald-700 bg-emerald-500/10",
                },
                {
                  label: "Pending crypto requests",
                  count: overviewQuery.data?.pendingCryptoRequests,
                  href: "/exchange/crypto",
                  icon: <Bitcoin className="h-4 w-4" />,
                  color: "text-orange-600 bg-orange-500/10",
                },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-3 transition-colors hover:border-border/70 hover:bg-muted/50"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                      {item.icon}
                    </span>
                    <span className="truncate text-sm font-medium">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold tabular-nums">
                      {formatNumber(item.count)}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-700">
                  <Wallet className="h-4 w-4" />
                </span>
                Wallet position
              </CardTitle>
              <CardDescription>Current customer wallet balances.</CardDescription>
            </CardHeader>
            <CardContent>
              {treasuryQuery.isLoading ? (
                <Skeleton className="h-8 w-40" />
              ) : (
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-2xl font-semibold tracking-tight tabular-nums">
                      {formatMoney(treasuryQuery.data?.totalPlatformBalance)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Across {formatNumber(treasuryQuery.data?.activeWallets)} active wallets
                    </p>
                  </div>
                  <CreditCard className="mb-1 h-5 w-5 text-muted-foreground/60" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className={`border-border/70 shadow-sm ${downCount > 0 ? "border-destructive/30 bg-destructive/[0.025]" : ""}`}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${downCount > 0 ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700"}`}>
                  <Activity className="h-4 w-4" />
                </span>
                Gateway health
              </CardTitle>
              <CardDescription>
                {healthQuery.isLoading
                  ? "Checking connected services…"
                  : downCount > 0
                    ? `${downCount} of ${totalGateways} gateways need attention`
                    : `${totalGateways} gateways monitored`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {healthQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : health.length === 0 ? (
                <p className="text-xs text-muted-foreground">No gateways configured.</p>
              ) : (
                <div className="space-y-1">
                  {health.slice(0, 4).map((gateway) => (
                    <div
                      key={gateway.name}
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            gateway.status === "UP"
                              ? "bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]"
                              : gateway.status === "DEGRADED"
                                ? "bg-amber-500"
                                : "bg-rose-500"
                          }`}
                        />
                        <span className="truncate text-xs font-medium">{gateway.name}</span>
                      </div>
                      <span className="flex shrink-0 items-center gap-2">
                        {gateway.latencyMs !== undefined && gateway.latencyMs !== null && (
                          <span className="text-[10px] tabular-nums text-muted-foreground">
                            {gateway.latencyMs} ms
                          </span>
                        )}
                        <StatusBadge status={gateway.status} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <Button variant="outline" size="sm" className="mt-3 w-full rounded-lg" asChild>
                <Link href="/integrations/health">
                  View integrations <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
