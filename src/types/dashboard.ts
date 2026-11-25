export interface DashboardAnalyticsPoint {
  date: string;
  transactions: number;
  successfulTransactions: number;
  volume: number;
  estimatedVasProfit: number;
  newUsers: number;
}

export interface DashboardAnalytics {
  days: 7 | 30 | 90;
  from: string;
  to: string;
  summary: {
    newUsers: number;
    newUsersChangePercent: number | null;
    successfulTransactions: number;
    successfulTransactionsChangePercent: number | null;
    transactionVolume: number;
    transactionVolumeChangePercent: number | null;
    estimatedVasProfit: number;
    estimatedVasProfitChangePercent: number | null;
    successRate: number;
  };
  series: DashboardAnalyticsPoint[];
  transactionTypes: Array<{
    type: string;
    count: number;
    volume: number;
  }>;
}
