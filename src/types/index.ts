export type { AdminRole, AdminUser, LoginResponse, RefreshResponse } from "./auth";
export type {
  UserListItem,
  WalletInfo,
  FeatureKey,
  FeatureLock,
  UserProfile,
} from "./users";
export type {
  Transaction,
  TransactionStatus,
  TransactionType,
  VasReconciliation,
  TreasurySummary,
} from "./transactions";
export type {
  ExchangeStatus,
  CryptoSellRequest,
  CryptoDirection,
  CryptoAsset,
  CryptoAssetInput,
  CryptoBuyPaymentAccount,
  CryptoReviewRequest,
  GiftCardSellRequest,
  GiftCardRiskFlag,
} from "./exchange";
export type { KycStatus, KycLevel, KycSubmission } from "./kyc";
export interface GiftCardBuyOrder {
  id: string;
  userId: string;
  brand: string;
  currency: string;
  cardAmount: number;
  totalNaira: number;
  reference: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "REJECTED";
  fulfillmentNote: string | null;
  user: { email?: string; firstName?: string; lastName?: string };
  createdAt: string;
}

export interface GiftCardWithdrawal {
  id: string;
  amount: number;
  reference: string;
  status: "PENDING" | "PAID" | "REJECTED";
  account: { accountName: string; accountNumber: string; bankName: string };
  user: { email?: string; firstName?: string; lastName?: string };
  createdAt: string;
}

export interface ReferralProgramConfig {
  enabled: boolean;
  inviterRewardNaira: number;
  inviteeRewardNaira: number;
}

export interface ReferralAdminResponse {
  config: ReferralProgramConfig;
  referrals: Array<Record<string, string | null>>;
}
export type {
  MarginConfig,
  VasMarginConfig,
  FeeType,
  FeeScope,
  FeeRule,
  CommissionType,
  BillerPricing,
  FeatureFlags,
  GiftCardFormat,
  GiftCardBrand,
  GiftCardBrandInput,
  GiftCardRate,
  GiftCardRateInput,
  RiskAction,
  GiftCardRiskConfig,
  SellPromptAction,
  SellPromptFrequency,
  SellPromptAudience,
  SellPromptConfig,
  FlightReferralConfig,
} from "./config";
export { GIFT_CARD_FORMAT_LABELS } from "./config";
export type {
  FraudRuleType,
  FraudRuleAction,
  FraudRule,
  CaseStatus,
  CaseNote,
  ComplianceCase,
  AuditLog,
} from "./compliance";
export type {
  MaintenanceMode,
  BannerType,
  AppBanner,
  NotificationSegment,
  BroadcastPayload,
  BroadcastResult,
} from "./system";
export type { GatewayStatus, GatewayHealth, WebhookEventStatus, WebhookEvent } from "./integrations";
export type { LogSource, LogFilters, LogTailResult, LogEntry } from "./logs";
export type { Paginated, PaginationParams } from "./pagination";
export type { DashboardAnalytics, DashboardAnalyticsPoint } from "./dashboard";

export interface DashboardOverview {
  totalUsers: number;
  totalTransactions: number;
  pendingCryptoRequests: number;
  pendingGiftCardRequests: number;
  pendingKycSubmissions: number;
  recentAuditLogs?: import("./compliance").AuditLog[];
  [key: string]: unknown;
}
