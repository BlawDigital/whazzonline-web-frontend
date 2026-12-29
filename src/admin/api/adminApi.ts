import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store/store';
import { ADMIN_API_URL } from './apiConfig';

export interface FlaggedReferral {
  id: string;
  createdAt: string;
  flaggedAt: string | null;
  flagReason: string | null;
  refereeName: string;
  status: string;
  referrer: {
    id: string;
    firstName: string | null;
    email: string | null;
    phone: string | null;
  };
  referee: {
    id: string;
    firstName: string | null;
    email: string | null;
    phone: string | null;
  } | null;
}

export interface AdminReferralRow {
  id: string;
  createdAt: string;
  refereeName: string;
  status: string;
  rewardAmount: number;
  statusReason: string | null;
  qualifiedAt: string | null;
  completedAt: string | null;
  flaggedAt: string | null;
  flagReason: string | null;
  reviewedAt: string | null;
  referrer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
  };
  referee: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
  } | null;
}

export interface AdminReferralsPage {
  referrals: AdminReferralRow[];
  total: number;
  page: number;
  pageSize: number;
  statusCounts: Record<string, number>;
  flaggedCount: number;
}

export interface AdminUserRow {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
  registrationType: string | null;
  status: string;
  createdAt: string;
  city: string | null;
  state: string | null;
  _count: { orders: number; referrals: number };
  paidOrders: number;
  totalSpent: number;
  lastPurchaseAt: string | null;
}

export interface AdminUserProfile extends AdminUserRow {
  updatedAt: string;
  dateOfBirth: string | null;
  address: string | null;
  countryCode: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  isVerified: boolean;
  emailVerified: boolean;
  lastLoginAt: string | null;
  statusUpdatedAt: string | null;
  statusReason: string | null;
  statusHistory?: Array<{
    id: string;
    action: string;
    reason: string | null;
    createdAt: string;
  }>;
  wallet: {
    availableBalance: number;
    mainBalance: number;
    referralBonus: number;
  } | null;
  kpis: {
    totalOrders: number;
    paidOrders: number;
    cancelledOrders: number;
    totalSpent: number;
    averageOrderValue: number;
    walletBalance: number | null;
  };
  referralCounts: Record<string, number>;
  dataCoverage: { lastLogin: boolean };
}

export interface AdminUserReferral {
  id: string;
  createdAt: string;
  refereeName: string;
  status: string;
  statusReason: string | null;
  qualifiedAt: string | null;
  completedAt: string | null;
  flaggedAt: string | null;
  flagReason: string | null;
  referrer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  };
  referee: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  } | null;
}

export interface AdminUserActivityEvent {
  id: string;
  kind: string;
  createdAt: string;
  summary: string;
}

export interface AdminUserNote {
  id: string;
  targetUserId: string;
  authorUserId: string;
  tag: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  };
}

export interface AdminUserAuditEvent {
  id: string;
  action: string;
  reason: string | null;
  beforeData: unknown;
  afterData: unknown;
  createdAt: string;
  actor: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  };
}

export type AdminUserAuditCategory = 'all' | 'ACCOUNT' | 'COMMUNICATION' | 'NOTES';

export interface AdminUserAuditResponse {
  events: AdminUserAuditEvent[];
  total: number;
  page: number;
  pageSize: number;
  categoryCounts: {
    ACCOUNT: number;
    COMMUNICATION: number;
    NOTES: number;
  };
}

export interface AdminUserOrder {
  id: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  total: number;
  paymentMethod: string;
  items: Array<{ id: string; name: string; quantity: number; unitPrice: number }>;
}

export interface AdminUserSupportTicket {
  id: string;
  subject: string;
  category: string;
  status: string;
  orderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserSupportTicketsResponse {
  tickets: AdminUserSupportTicket[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminUserOrdersResponse {
  orders: AdminUserOrder[];
  total: number;
  page: number;
  pageSize: number;
}

type AdminUserOrdersQuery = {
  userId: string;
  search?: string;
  status?: string;
  paymentStatus?: string;
  page?: number;
  pageSize?: number;
};

function isAdminUserOrder(value: unknown): value is AdminUserOrder {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    'createdAt' in value &&
    typeof value.createdAt === 'string' &&
    'status' in value &&
    typeof value.status === 'string' &&
    'paymentStatus' in value &&
    typeof value.paymentStatus === 'string' &&
    'total' in value &&
    typeof value.total === 'number' &&
    'paymentMethod' in value &&
    typeof value.paymentMethod === 'string' &&
    'items' in value &&
    Array.isArray(value.items) &&
    value.items.every(
      (item: unknown) =>
        typeof item === 'object' &&
        item !== null &&
        'id' in item &&
        typeof item.id === 'string' &&
        'name' in item &&
        typeof item.name === 'string' &&
        'quantity' in item &&
        typeof item.quantity === 'number' &&
        'unitPrice' in item &&
        typeof item.unitPrice === 'number',
    )
  );
}

function isAdminUserOrdersResponse(
  value: unknown,
): value is AdminUserOrdersResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'orders' in value &&
    Array.isArray(value.orders) &&
    'total' in value &&
    typeof value.total === 'number' &&
    'page' in value &&
    typeof value.page === 'number' &&
    'pageSize' in value &&
    typeof value.pageSize === 'number'
  );
}

export function normalizeAdminUserOrdersResponse(
  response: unknown,
  query: AdminUserOrdersQuery,
): AdminUserOrdersResponse {
  if (isAdminUserOrdersResponse(response)) return response;
  if (Array.isArray(response) && response.every(isAdminUserOrder)) {
    const search = query.search?.trim().toLowerCase();
    const filteredOrders = response.filter((order) => {
      const matchesStatus =
        !query.status ||
        query.status === 'all' ||
        order.status.toLowerCase() === query.status.toLowerCase();
      const matchesPaymentStatus =
        !query.paymentStatus ||
        query.paymentStatus === 'all' ||
        order.paymentStatus.toLowerCase() === query.paymentStatus.toLowerCase();
      const matchesSearch =
        !search ||
        [
          order.id,
          order.paymentMethod,
          order.paymentStatus,
          ...order.items.map((item) => item.name),
        ]
          .join(' ')
          .toLowerCase()
          .includes(search);
      return matchesStatus && matchesPaymentStatus && matchesSearch;
    });
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;

    return {
      orders: filteredOrders.slice((page - 1) * pageSize, page * pageSize),
      total: filteredOrders.length,
      page,
      pageSize,
    };
  }
  throw new Error('The admin API returned an unsupported user-orders response.');
}

export interface AdminVendorRow {
  id: string;
  userId: string;
  storeName: string;
  category: string;
  subCategory: string;
  city: string;
  state: string;
  reviewStatus: string;
  setupCompleted: boolean;
  createdAt: string;
  productCount: number;
  orderCount: number;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    avatarUrl: string | null;
    countryCode: string | null;
    isActive: boolean;
    isVerified: boolean;
    createdAt: string;
  };
}

export interface AdminVendorProfile extends AdminVendorRow {
  updatedAt: string;
  address: string;
  landmark: string | null;
  description: string;
  about: string | null;
  storefrontDetails: unknown;
  socialLinks: unknown;
  representativeName: string | null;
  representativeRole: string | null;
  representativeBio: string | null;
  representativePhotoUrl: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  sellerType: string | null;
  submittedAt: string | null;
  products: Array<{ status: string }>;
  metrics: {
    totalOrders: number;
    paidOrders: number;
    grossSales: number;
    productCount: number;
    productsByStatus: Record<string, number>;
    orderMetricsTruncated: boolean;
  };
}

export interface AdminVendorActivityEvent {
  id: string;
  kind: string;
  createdAt: string;
  summary: string;
  actor?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  };
  details?: string;
}

export interface AdminVendorActivityPage {
  events: AdminVendorActivityEvent[];
  total: number;
  truncated: boolean;
  sessionTrackingAvailable: boolean;
}

export interface AdminVendorProduct {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  category: string;
  mainCategory: string | null;
  brand: string | null;
  unitPrice: number;
  quantity: number;
  status: string;
  imageUrls: string[];
}

export interface AdminVendorOrder {
  id: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  vendorTotal: number;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  } | null;
  items: Array<{ id: string; name: string; quantity: number; unitPrice: number }>;
}

export interface AdminVendorReferralResult {
  referrals: Array<{
    id: string;
    createdAt: string;
    refereeName: string;
    status: string;
    qualifiedAt: string | null;
    completedAt: string | null;
    flagReason: string | null;
    referee: {
      id: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
    } | null;
  }>;
  counts: Record<string, number>;
  truncated: boolean;
}

export interface AdminVendorReport {
  totalOrders: number;
  paidOrders: number;
  grossSales: number;
  trend: Array<{ date: string; orders: number; sales: number }>;
  truncated: boolean;
}

export interface AdminVendorAnalytics {
  totalVendors: number;
  activeVendors: number;
  statusCounts: Record<string, number>;
  signupTrend: Array<{ date: string; count: number }>;
  salesTrend: Array<{ date: string; sales: number; units: number }>;
  paidUnits: number;
  paidSales: number;
  topVendors: Array<{
    vendorId: string;
    vendorName: string;
    paidUnits: number;
    paidOrders: number;
    paidSales: number;
  }>;
  dataTruncated: boolean;
}

export interface AdminUserAnalytics {
  totalUsers: number;
  activeUsers: number;
  buyers: number;
  vendors: number;
  newUsersLast30Days: number;
  newUsersInRange?: number;
  signupTrend: Array<{ date: string; count: number }>;
  returningPurchasers: number;
  purchaserRepeatRate: number;
  dataCoverage: {
    loginActivity: boolean;
    deviceAndLocationHistory: boolean;
    retention: boolean;
    signupTrendTruncated: boolean;
  };
}

export interface AdminDateRange {
  from: string;
  to: string;
}

export interface AdminPurchaserAnalytics {
  totalBuyers: number;
  uniquePurchasers: number;
  paidOrders: number;
  grossMerchandiseValue: number;
  repeatPurchasers: number;
  repeatPurchaseRate: number;
  funnel: {
    activeUsers: number;
    viewedProduct: number | null;
    addedToCart: number | null;
    ordered: number;
    paid: number;
  };
  purchaseTrend: Array<{ date: string; orders: number; sales: number }>;
  dataCoverage: {
    productViews: boolean;
    cartEvents: boolean;
    refundAmounts: boolean;
  };
}

export interface AdminFinanceSummary {
  transactionCount: number;
  statusCounts: Record<string, number>;
  orderStatusCounts: Record<string, number>;
  paidOrders: number;
  grossMerchandiseValue: number;
  recordedRefundsAndCancellations: number;
  netRevenue: number;
  averageOrderValue: number;
  failedPaymentRate: number;
  newTransactionsThisMonth: number;
  paidOrdersThisMonth: number;
  grossMerchandiseValueThisMonth: number;
  netRevenueThisMonth: number;
  revenueTrend: Array<{
    date: string;
    transactions: number;
    paidOrders: number;
    gmv: number;
    netRevenue: number;
  }>;
  revenueTrendTruncated: boolean;
  paymentMethods: Array<{
    method: string;
    attempts: number;
    successful: number;
    failed: number;
    successRate: number;
  }>;
  dataCoverage: {
    failureReasons: boolean;
    retryStatus: boolean;
    refundApprover: boolean;
    refundAmounts: boolean;
    paymentProof: boolean;
  };
}

export interface AdminReconciliationResult {
  assumptions: string[];
  dateRange: { from: string; to: string; timeZone: string };
  dailyTotalsAvailable: boolean;
  dailyTotals: Array<{
    date: string;
    platformAmount: number;
    reportAmount: number;
    platformOrders: number;
    reportRows: number;
    difference: number;
    result: 'matched' | 'paystack_only' | 'whazzonline_only' | 'amount_mismatch';
  }>;
  unassignedReportDateRows: number;
  expectedTotal: number;
  reportTotal: number;
  difference: number;
  counts: {
    reportRows: number;
    matched: number;
    amountMismatches: number;
    paystackOnly: number;
    duplicateReferences: number;
    whazzonlineOnly: number;
  };
  rows: Array<{
    rowNumber: number;
    reference: string;
    amount: number;
    fee: number | null;
    status: string | null;
    date: string | null;
    duplicate: boolean;
    orderId: string | null;
    platformAmount: number | null;
    difference: number | null;
    result: 'duplicate' | 'paystack_only' | 'matched' | 'amount_mismatch';
  }>;
  platformOnly: Array<{
    orderId: string;
    reference: string | null;
    createdAt: string;
    amount: number;
  }>;
}

export interface AdminTransaction {
  id: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReference: string | null;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  } | null;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    vendorId: string;
    vendorName: string;
  }>;
  fulfillments: Array<{
    id: string;
    status: string;
    updatedAt: string;
    deliveryRequest: {
      id: string;
      status: string;
      provider: string;
      serviceLevel: string;
      trackingCode: string;
      updatedAt: string;
    } | null;
  }>;
  review: {
    orderId: string;
    reason: string;
    flaggedByUserId: string;
    flaggedAt: string;
  } | null;
}

export interface AdminOrderSummary {
  totalOrders: number;
  statusCounts: Record<string, number>;
  returnRequests: number;
  trend: Array<{
    date: string;
    orders: number;
    delivered: number;
    paidRevenue: number;
  }>;
  trendTruncated: boolean;
}

export interface AdminOrderRow {
  id: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  guestFirstName: string | null;
  guestLastName: string | null;
  items: Array<{ vendorId: string; vendorName: string; quantity: number }>;
}

export interface AdminOrder extends AdminOrderRow {
  updatedAt: string;
  completedAt: string | null;
  paymentReference: string | null;
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  deliveryAddress: string;
  latitude: number;
  longitude: number;
  guestEmail: string | null;
  guestPhone: string | null;
  paymentMethod: string;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
  } | null;
  items: Array<{
    id: string;
    productId: string;
    vendorId: string;
    vendorName: string;
    name: string;
    subtitle: string;
    imageUri: string;
    quantity: number;
    unitPrice: number;
    selectedColor: string | null;
    selectedSize: string | null;
  }>;
  fulfillments: Array<{
    id: string;
    vendorId: string;
    status: string;
    rejectionReason: string | null;
    history: Array<{
      id: string;
      status: string;
      actorUserId: string | null;
      reason: string | null;
      createdAt: string;
    }>;
    deliveryRequest: {
      id: string;
      provider: string;
      serviceLevel: string;
      status: string;
      fee: number;
      etaMinutes: number;
      trackingCode: string;
      rider: Record<string, unknown>;
      createdAt: string;
      updatedAt: string;
    } | null;
  }>;
}

export interface AdminSystemAlert {
  id: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  category: 'PAYMENT' | 'DELIVERY' | 'VENDOR';
  title: string;
  detail: string;
  createdAt: string;
  entityId: string;
  href: string;
}

export interface AdminSystemAlerts {
  alerts: AdminSystemAlert[];
  counts: {
    all: number;
    critical: number;
    warning: number;
    info: number;
    resolved: number;
  };
  resolvedHistoryAvailable: boolean;
}

export interface AdminRefundRequest {
  id: string;
  createdAt: string;
  reason: string;
  description: string;
  status: string;
  order: {
    id: string;
    total: number;
    user: {
      id: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
    } | null;
    items: Array<{ vendorName: string; unitPrice: number; quantity: number }>;
  };
}

export interface AdminDeliveryPartner {
  id: string;
  type: 'AGENCY' | 'RIDER';
  name: string;
  email: string | null;
  phone: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewReason: string | null;
  createdAt: string;
  metrics: {
    deliveries: number;
    completedDeliveries: number;
    activeRiders: number;
    averageDeliveryMinutes: number | null;
    onTimeRate: number | null;
    rating: number | null;
    metricsTruncated: boolean;
  };
}

export interface AdminDelivery {
  id: string;
  provider: string;
  serviceLevel: string;
  status: string;
  fee: number;
  etaMinutes: number;
  trackingCode: string;
  rider: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  minutesInStatus: number;
  stuck: boolean;
  unassigned: boolean;
  fulfillment: {
    status: string;
    updatedAt: string;
    order: {
      id: string;
      status: string;
      deliveryAddress: string;
      user: {
        id: string;
        firstName: string | null;
        lastName: string | null;
        phone: string | null;
      } | null;
      items: Array<{ name: string; vendorName: string; vendorId: string }>;
    };
  };
}

export interface AdminDeliveryMetrics {
  totalDeliveries: number;
  delayedDeliveries: number;
  cancelledDeliveries: number;
  statusCounts: Record<string, number>;
  onTimeRate: number | null;
  averagePickupToDeliveryMinutes: number | null;
  dataCoverage: {
    deliveryCompletionTimestamps: boolean;
    pickupTimestamps: boolean;
    statusHistory: boolean;
    onTimeUsesRequestEta: boolean;
    metricsTruncated: boolean;
  };
  metricsTruncated: boolean;
}

export interface AdminScrollRecord {
  id: string;
  createdAt: string;
  title: string;
  caption: string;
  mediaUrl: string;
  mediaType: string;
  topic: string;
  merchant: {
    id: string;
    userId: string;
    storeName: string;
    category: string;
    subCategory: string;
    user: {
      firstName: string | null;
      lastName: string | null;
      email: string | null;
    };
  };
}

export interface AdminScrollPage {
  scrolls: AdminScrollRecord[];
  total: number;
  page: number;
  pageSize: number;
  dataCoverage: {
    reviewStatus: boolean;
    views: boolean;
    likes: boolean;
    reports: boolean;
  };
}

export interface AdminSavedView {
  id: string;
  name: string;
  entity: 'TRANSACTIONS' | 'USERS' | 'VENDORS' | 'DELIVERIES';
  filters: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditPage {
  events: Array<AdminUserAuditEvent & {
    entityType: string;
    entityId: string;
    ipAddress: string | null;
  }>;
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminLoginSession {
  id: string;
  createdAt: string;
  lastActivityAt: string;
  ipAddress: string | null;
  userAgent: string | null;
  revokedAt: string | null;
  current: boolean;
}

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'OPERATIONS'
  | 'MODERATION'
  | 'FINANCE'
  | 'SUPPORT_ADMIN'
  | 'READ_ONLY_VIEWER';

export interface AdminAccess {
  role: AdminRole;
  permissions: string[];
  canManageAdmins: boolean;
}

export interface AdminRoleMatrixEntry {
  role: AdminRole;
  permissions: string[];
  canManageAdmins: boolean;
}

export interface AdminSecurityPolicy {
  emailAndPasswordRequired: boolean;
  emailVerificationCodeRequired: boolean;
  sessionTimeoutMinutes: number;
  logoutOnInactivity: boolean;
  successfulLoginsRecorded: boolean;
}

export interface ManagedAdmin {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  createdAt: string;
  role: AdminRole;
}

export interface AdminInvitation {
  id: string;
  email: string;
  role: AdminRole;
  createdAt: string;
  expiresAt: string;
  createdBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  };
}

export interface AdminReportSettings {
  recipients: string[];
  timeZone: string;
  dailyTime: string;
  weeklyDay: string;
  weeklyTime: string;
  updatedAt: string | null;
}

export interface AdminReportDelivery {
  id: string;
  scheduleType: 'DAILY' | 'WEEKLY';
  periodKey: string;
  recipients: string[];
  status: string;
  attempts: number;
  lastAttemptAt: string | null;
  sentAt: string | null;
  lastError: string | null;
  createdAt: string;
}

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: fetchBaseQuery({
    baseUrl: ADMIN_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: [
    'FlaggedReferrals',
    'AdminUsers',
    'AdminUserProfile',
    'AdminTransactions',
    'AdminDeliveries',
    'AdminModeration',
    'AdminSavedViews',
    'AdminAudit',
    'AdminAccess',
    'AdminAccounts',
    'AdminOrders',
    'SystemAlerts',
    'VendorDirectory',
  ],
  endpoints: (builder) => ({
    getAdminAccess: builder.query<AdminAccess, void>({
      query: () => '/users/admin/access/me',
      providesTags: ['AdminAccess'],
    }),
    getAdminRoleMatrix: builder.query<AdminRoleMatrixEntry[], void>({
      query: () => '/users/admin/access/roles',
    }),
    getAdminSecurityPolicy: builder.query<AdminSecurityPolicy, void>({
      query: () => '/users/admin/access/security-policy',
    }),
    getManagedAdmins: builder.query<ManagedAdmin[], void>({
      query: () => '/users/admin/access/admins',
      providesTags: ['AdminAccounts'],
    }),
    changeManagedAdminRole: builder.mutation<
      { userId: string; role: AdminRole },
      { userId: string; role: AdminRole }
    >({
      query: ({ userId, role }) => ({
        url: `/users/admin/access/admins/${encodeURIComponent(userId)}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['AdminAccounts', 'AdminAccess'],
    }),
    deactivateManagedAdmin: builder.mutation<
      { userId: string; deactivated: boolean },
      string
    >({
      query: (userId) => ({
        url: `/users/admin/access/admins/${encodeURIComponent(userId)}/deactivate`,
        method: 'POST',
      }),
      invalidatesTags: ['AdminAccounts'],
    }),
    getAdminInvitations: builder.query<AdminInvitation[], void>({
      query: () => '/users/admin/access/invitations',
      providesTags: ['AdminAccounts'],
    }),
    createAdminInvitation: builder.mutation<
      { id: string; email: string; role: AdminRole; expiresAt: string },
      { email: string; role: AdminRole }
    >({
      query: (body) => ({
        url: '/users/admin/access/invitations',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdminAccounts'],
    }),
    revokeAdminInvitation: builder.mutation<
      { id: string; revoked: boolean },
      string
    >({
      query: (invitationId) => ({
        url: `/users/admin/access/invitations/${encodeURIComponent(invitationId)}/revoke`,
        method: 'POST',
      }),
      invalidatesTags: ['AdminAccounts'],
    }),
    getFlaggedReferrals: builder.query<FlaggedReferral[], void>({
      query: () => '/referrals/admin/flagged',
      providesTags: ['FlaggedReferrals'],
    }),
    getAdminReferrals: builder.query<
      AdminReferralsPage,
      {
        search?: string;
        status?: string;
        flagged?: 'all' | 'flagged' | 'unflagged';
        from?: string;
        to?: string;
        page?: number;
        pageSize?: number;
      }
    >({
      query: (params) => ({ url: '/referrals/admin', params }),
      providesTags: ['FlaggedReferrals'],
    }),
    getAdminUsers: builder.query<
      { users: AdminUserRow[]; total: number; page: number; pageSize: number },
      {
        search?: string;
        type?: string;
        status?: string;
        page?: number;
        pageSize?: number;
        city?: string;
        state?: string;
        createdFrom?: string;
        createdTo?: string;
        minSpend?: number;
        maxSpend?: number;
      }
    >({
      query: (params) => ({ url: '/users/admin', params }),
      providesTags: ['AdminUsers'],
    }),
    getAdminUser: builder.query<AdminUserProfile, string>({
      query: (userId) => `/users/admin/${encodeURIComponent(userId)}`,
      providesTags: (_result, _error, userId) => [
        { type: 'AdminUserProfile', id: userId },
      ],
    }),
    getAdminUserOrders: builder.query<
      AdminUserOrdersResponse,
      AdminUserOrdersQuery
    >({
      query: ({ userId, ...params }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/orders`,
        params,
      }),
      transformResponse: (response, _meta, query) =>
        normalizeAdminUserOrdersResponse(response, query),
      providesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-orders` },
      ],
    }),
    getAdminUserSupportTickets: builder.query<
      AdminUserSupportTicketsResponse,
      { userId: string; page?: number; pageSize?: number }
    >({
      query: ({ userId, ...params }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/support-tickets`,
        params,
      }),
      providesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-support-tickets` },
      ],
    }),
    getAdminUserReferrals: builder.query<AdminUserReferral[], string>({
      query: (userId) =>
        `/users/admin/${encodeURIComponent(userId)}/referrals`,
      providesTags: (_result, _error, userId) => [
        { type: 'AdminUserProfile', id: `${userId}-referrals` },
      ],
    }),
    getAdminUserActivity: builder.query<
      { events: AdminUserActivityEvent[]; sessionTrackingAvailable: boolean },
      string
    >({
      query: (userId) =>
        `/users/admin/${encodeURIComponent(userId)}/activity`,
      providesTags: (_result, _error, userId) => [
        { type: 'AdminUserProfile', id: `${userId}-activity` },
      ],
    }),
    getAdminUserNotes: builder.query<
      AdminUserNote[],
      { userId: string; tag?: string }
    >({
      query: ({ userId, tag }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/notes`,
        params: tag ? { tag } : undefined,
      }),
      providesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-notes` },
      ],
    }),
    contactAdminUser: builder.mutation<
      { userId: string; sent: boolean },
      { userId: string; subject: string; message: string }
    >({
      query: ({ userId, ...body }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/message`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-audit` },
        { type: 'AdminUserProfile', id: `${userId}-activity` },
      ],
    }),
    createAdminUserNote: builder.mutation<
      AdminUserNote,
      { userId: string; tag: string; content: string }
    >({
      query: ({ userId, ...body }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/notes`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-notes` },
        { type: 'AdminUserProfile', id: `${userId}-audit` },
      ],
    }),
    updateAdminUserNote: builder.mutation<
      AdminUserNote,
      { userId: string; noteId: string; tag: string; content: string }
    >({
      query: ({ userId, noteId, ...body }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/notes/${encodeURIComponent(noteId)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-notes` },
        { type: 'AdminUserProfile', id: `${userId}-audit` },
      ],
    }),
    deleteAdminUserNote: builder.mutation<
      { id: string; deleted: boolean },
      { userId: string; noteId: string }
    >({
      query: ({ userId, noteId }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/notes/${encodeURIComponent(noteId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-notes` },
        { type: 'AdminUserProfile', id: `${userId}-audit` },
      ],
    }),
    setAdminUserStatus: builder.mutation<
      { userId: string; status: string; isActive: boolean },
      { userId: string; action: 'SUSPEND' | 'CLOSE' | 'REACTIVATE'; reason: string }
    >({
      query: ({ userId, ...body }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        'AdminUsers',
        { type: 'AdminUserProfile', id: userId },
        { type: 'AdminUserProfile', id: `${userId}-audit` },
      ],
    }),
    getAdminUserAudit: builder.query<
      AdminUserAuditResponse,
      { userId: string; category?: AdminUserAuditCategory; page?: number; pageSize?: number }
    >({
      query: ({ userId, ...params }) => ({
        url: `/users/admin/${encodeURIComponent(userId)}/audit`,
        params,
      }),
      providesTags: (_result, _error, { userId }) => [
        { type: 'AdminUserProfile', id: `${userId}-audit` },
      ],
    }),
    getAdminVendors: builder.query<
      { vendors: AdminVendorRow[]; total: number; page: number; pageSize: number },
      { search?: string; status?: string; page?: number; pageSize?: number }
    >({
      query: (params) => ({ url: '/vendors/admin', params }),
      providesTags: ['VendorDirectory'],
    }),
    getAdminVendorAnalytics: builder.query<AdminVendorAnalytics, void>({
      query: () => '/vendors/admin/analytics',
      providesTags: ['VendorDirectory'],
    }),
    getAdminVendor: builder.query<AdminVendorProfile, string>({
      query: (userId) => `/vendors/admin/${encodeURIComponent(userId)}`,
      providesTags: (_result, _error, userId) => [
        { type: 'VendorDirectory', id: userId },
      ],
    }),
    getAdminVendorActivity: builder.query<
      AdminVendorActivityPage,
      { userId: string; days?: 7 | 30 | 90 }
    >({
      query: ({ userId, ...params }) => ({
        url: `/vendors/admin/${encodeURIComponent(userId)}/activity`,
        params,
      }),
      providesTags: (_result, _error, { userId }) => [
        { type: 'VendorDirectory', id: `${userId}-activity` },
      ],
    }),
    getAdminVendorProducts: builder.query<AdminVendorProduct[], string>({
      query: (userId) => `/vendors/admin/${encodeURIComponent(userId)}/products`,
      providesTags: (_result, _error, userId) => [
        { type: 'VendorDirectory', id: `${userId}-products` },
      ],
    }),
    getAdminVendorOrders: builder.query<
      { orders: AdminVendorOrder[]; total: number; truncated: boolean },
      string
    >({
      query: (userId) => `/vendors/admin/${encodeURIComponent(userId)}/orders`,
      providesTags: (_result, _error, userId) => [
        { type: 'VendorDirectory', id: `${userId}-orders` },
      ],
    }),
    getAdminVendorReferrals: builder.query<AdminVendorReferralResult, string>({
      query: (userId) => `/vendors/admin/${encodeURIComponent(userId)}/referrals`,
      providesTags: (_result, _error, userId) => [
        { type: 'VendorDirectory', id: `${userId}-referrals` },
      ],
    }),
    getAdminVendorReports: builder.query<AdminVendorReport, string>({
      query: (userId) => `/vendors/admin/${encodeURIComponent(userId)}/reports`,
      providesTags: (_result, _error, userId) => [
        { type: 'VendorDirectory', id: `${userId}-reports` },
      ],
    }),
    getAdminScrolls: builder.query<
      AdminScrollPage,
      { search?: string; category?: string; vendor?: string; page?: number; pageSize?: number }
    >({
      query: (params) => ({ url: '/moderation/admin/scrolls', params }),
      providesTags: ['AdminModeration'],
    }),
    setAdminVendorReview: builder.mutation<
      { userId: string; reviewStatus: string },
      { userId: string; status: 'PENDING' | 'APPROVED' | 'REJECTED'; reason?: string }
    >({
      query: ({ userId, ...body }) => ({
        url: `/vendors/admin/${encodeURIComponent(userId)}/review`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        'VendorDirectory',
        { type: 'VendorDirectory', id: userId },
      ],
    }),
    getUserAnalytics: builder.query<AdminUserAnalytics, AdminDateRange | void>({
      query: (params) => ({
        url: '/analytics/admin/users',
        params: params ? { from: params.from, to: params.to } : undefined,
      }),
    }),
    getPurchaserAnalytics: builder.query<AdminPurchaserAnalytics, AdminDateRange | void>({
      query: (params) => ({
        url: '/analytics/admin/purchasers',
        params: params ? { from: params.from, to: params.to } : undefined,
      }),
    }),
    getFinanceSummary: builder.query<AdminFinanceSummary, AdminDateRange | void>({
      query: (params) => ({
        url: '/transactions/admin/summary',
        params: params ? { from: params.from, to: params.to } : undefined,
      }),
    }),
    getAdminTransactions: builder.query<
      { transactions: AdminTransaction[]; total: number; page: number; pageSize: number },
      {
        search?: string;
        status?: string;
        from?: string;
        to?: string;
        minAmount?: number;
        maxAmount?: number;
        page?: number;
        pageSize?: number;
      }
    >({
      query: (params) => ({ url: '/transactions/admin', params }),
      providesTags: ['AdminTransactions'],
    }),
    getAdminOrderSummary: builder.query<AdminOrderSummary, AdminDateRange | void>({
      query: (params) => ({
        url: '/orders/admin/summary',
        params: params ? { from: params.from, to: params.to } : undefined,
      }),
      providesTags: ['AdminOrders'],
    }),
    getAdminOrders: builder.query<
      { orders: AdminOrderRow[]; total: number; page: number; pageSize: number },
      {
        search?: string;
        status?: string;
        from?: string;
        to?: string;
        minAmount?: number;
        maxAmount?: number;
        page?: number;
        pageSize?: number;
      }
    >({
      query: (params) => ({ url: '/orders/admin', params }),
      providesTags: ['AdminOrders'],
    }),
    getAdminOrder: builder.query<AdminOrder, string>({
      query: (orderId) => `/orders/admin/${encodeURIComponent(orderId)}`,
      providesTags: (_result, _error, orderId) => [
        { type: 'AdminOrders', id: orderId },
      ],
    }),
    updateAdminOrderStatus: builder.mutation<
      AdminOrder & {
        customerNotification?: {
          status: 'sent' | 'failed' | 'not_requested';
          message: string;
        };
      },
      {
        orderId: string;
        vendorId: string;
        status: 'pending' | 'processing' | 'ready' | 'out_for_delivery' | 'delivered' | 'rejected';
        reason?: string;
        trackingCode?: string;
        notifyCustomer?: boolean;
      }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/orders/admin/${encodeURIComponent(orderId)}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { orderId }) => [
        'AdminOrders',
        'AdminTransactions',
        { type: 'AdminOrders', id: orderId },
      ],
    }),
    contactAdminOrderCustomer: builder.mutation<
      { sent: boolean; message: string },
      { orderId: string; subject: string; message: string }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/orders/admin/${encodeURIComponent(orderId)}/contact`,
        method: 'POST',
        body,
      }),
    }),
    getAdminSystemAlerts: builder.query<AdminSystemAlerts, void>({
      query: () => '/alerts/admin',
      providesTags: ['SystemAlerts'],
    }),
    getAdminRefundRequests: builder.query<AdminRefundRequest[], void>({
      query: () => '/transactions/admin/refunds',
      providesTags: ['AdminTransactions'],
    }),
    flagAdminTransaction: builder.mutation<
      AdminTransaction['review'],
      { orderId: string; reason: string }
    >({
      query: ({ orderId, reason }) => ({
        url: `/transactions/admin/${encodeURIComponent(orderId)}/review`,
        method: 'PATCH',
        body: { reason },
      }),
      invalidatesTags: ['AdminTransactions'],
    }),
    reconcilePaystackReport: builder.mutation<
      AdminReconciliationResult,
      { file: File; from: string; to: string; amountUnit: 'major' | 'minor' }
    >({
      query: ({ file, from, to, amountUnit }) => {
        const body = new FormData();
        body.append('file', file);
        body.append('from', from);
        body.append('to', to);
        body.append('amountUnit', amountUnit);
        return { url: '/transactions/admin/reconciliation', method: 'POST', body };
      },
    }),
    getAdminDeliveries: builder.query<AdminDelivery[], { status?: string }>({
      query: (params) => ({ url: '/deliveries/admin/board', params }),
      providesTags: ['AdminDeliveries'],
    }),
    getAdminDeliveriesExport: builder.query<AdminDelivery[], { status?: string }>({
      query: (params) => ({ url: '/deliveries/admin/export', params }),
    }),
    getAdminDeliveryMetrics: builder.query<AdminDeliveryMetrics, void>({
      query: () => '/deliveries/admin/metrics',
    }),
    getAdminDeliveryPartners: builder.query<AdminDeliveryPartner[], void>({
      query: () => '/deliveries/admin/partners',
      providesTags: ['AdminDeliveries'],
    }),
    createAdminDeliveryPartner: builder.mutation<
      AdminDeliveryPartner,
      { type: 'AGENCY' | 'RIDER'; name: string; email?: string; phone?: string }
    >({
      query: (body) => ({
        url: '/deliveries/admin/partners',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdminDeliveries'],
    }),
    reviewAdminDeliveryPartner: builder.mutation<
      AdminDeliveryPartner,
      { partnerId: string; status: 'APPROVED' | 'REJECTED'; reason: string }
    >({
      query: ({ partnerId, ...body }) => ({
        url: `/deliveries/admin/partners/${encodeURIComponent(partnerId)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['AdminDeliveries'],
    }),
    reassignAdminDelivery: builder.mutation<
      AdminDelivery,
      { deliveryRequestId: string; riderId: string; agencyId?: string; reason: string }
    >({
      query: ({ deliveryRequestId, ...body }) => ({
        url: `/deliveries/admin/${encodeURIComponent(deliveryRequestId)}/reassign`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['AdminDeliveries'],
    }),
    getAdminSavedViews: builder.query<AdminSavedView[], void>({
      query: () => '/reports/admin/views',
      providesTags: ['AdminSavedViews'],
    }),
    getAdminReportSettings: builder.query<AdminReportSettings, void>({
      query: () => '/reports/admin/schedule',
      providesTags: ['AdminAccounts'],
    }),
    updateAdminReportSettings: builder.mutation<
      AdminReportSettings,
      { recipients: string[] }
    >({
      query: (body) => ({
        url: '/reports/admin/schedule',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['AdminAccounts'],
    }),
    getAdminReportDeliveries: builder.query<AdminReportDelivery[], void>({
      query: () => '/reports/admin/deliveries',
      providesTags: ['AdminAccounts'],
    }),
    retryAdminReportDelivery: builder.mutation<
      Pick<AdminReportDelivery, 'id' | 'status' | 'attempts' | 'sentAt' | 'lastError'>,
      string
    >({
      query: (deliveryId) => ({
        url: `/reports/admin/deliveries/${encodeURIComponent(deliveryId)}/retry`,
        method: 'POST',
      }),
      invalidatesTags: ['AdminAccounts'],
    }),
    createAdminSavedView: builder.mutation<
      AdminSavedView,
      { name: string; entity: AdminSavedView['entity']; filters: Record<string, string> }
    >({
      query: (body) => ({
        url: '/reports/admin/views',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdminSavedViews'],
    }),
    deleteAdminSavedView: builder.mutation<
      { id: string; deleted: boolean },
      string
    >({
      query: (viewId) => ({
        url: `/reports/admin/views/${encodeURIComponent(viewId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminSavedViews'],
    }),
    getAdminAudit: builder.query<
      AdminAuditPage,
      {
        page?: number;
        pageSize?: number;
        entityType?: string;
        action?: string;
        search?: string;
        actor?: string;
        target?: string;
        from?: string;
        to?: string;
      }
    >({
      query: (params) => ({ url: '/audit/admin', params }),
      providesTags: ['AdminAudit'],
    }),
    getAdminAuditExport: builder.query<
      AdminAuditPage,
      {
        page?: number;
        pageSize?: number;
        entityType?: string;
        action?: string;
        search?: string;
        actor?: string;
        target?: string;
        from?: string;
        to?: string;
      }
    >({
      query: (params) => ({ url: '/audit/admin/export', params }),
    }),
    getAdminLoginSessions: builder.query<AdminLoginSession[], void>({
      query: () => '/users/admin/security/login-sessions',
    }),
  }),
});

export const {
  useGetAdminAccessQuery,
  useGetAdminRoleMatrixQuery,
  useGetAdminSecurityPolicyQuery,
  useGetManagedAdminsQuery,
  useChangeManagedAdminRoleMutation,
  useDeactivateManagedAdminMutation,
  useGetAdminInvitationsQuery,
  useCreateAdminInvitationMutation,
  useRevokeAdminInvitationMutation,
  useGetFlaggedReferralsQuery,
  useGetAdminReferralsQuery,
  useGetAdminUsersQuery,
  useGetAdminUserQuery,
  useGetAdminUserOrdersQuery,
  useGetAdminUserSupportTicketsQuery,
  useGetAdminUserReferralsQuery,
  useGetAdminUserActivityQuery,
  useGetAdminUserNotesQuery,
  useContactAdminUserMutation,
  useCreateAdminUserNoteMutation,
  useUpdateAdminUserNoteMutation,
  useDeleteAdminUserNoteMutation,
  useSetAdminUserStatusMutation,
  useGetAdminUserAuditQuery,
  useGetAdminVendorsQuery,
  useGetAdminVendorAnalyticsQuery,
  useGetAdminVendorQuery,
  useGetAdminVendorActivityQuery,
  useGetAdminVendorProductsQuery,
  useGetAdminVendorOrdersQuery,
  useGetAdminVendorReferralsQuery,
  useGetAdminVendorReportsQuery,
  useGetAdminScrollsQuery,
  useSetAdminVendorReviewMutation,
  useGetUserAnalyticsQuery,
  useGetPurchaserAnalyticsQuery,
  useGetFinanceSummaryQuery,
  useGetAdminTransactionsQuery,
  useGetAdminOrderSummaryQuery,
  useGetAdminOrdersQuery,
  useGetAdminOrderQuery,
  useUpdateAdminOrderStatusMutation,
  useContactAdminOrderCustomerMutation,
  useGetAdminSystemAlertsQuery,
  useGetAdminRefundRequestsQuery,
  useFlagAdminTransactionMutation,
  useReconcilePaystackReportMutation,
  useGetAdminDeliveriesQuery,
  useLazyGetAdminDeliveriesExportQuery,
  useGetAdminDeliveryMetricsQuery,
  useGetAdminDeliveryPartnersQuery,
  useCreateAdminDeliveryPartnerMutation,
  useReviewAdminDeliveryPartnerMutation,
  useReassignAdminDeliveryMutation,
  useGetAdminSavedViewsQuery,
  useGetAdminReportSettingsQuery,
  useUpdateAdminReportSettingsMutation,
  useGetAdminReportDeliveriesQuery,
  useRetryAdminReportDeliveryMutation,
  useCreateAdminSavedViewMutation,
  useDeleteAdminSavedViewMutation,
  useGetAdminAuditQuery,
  useGetAdminAuditExportQuery,
  useGetAdminLoginSessionsQuery,
} = adminApi;
