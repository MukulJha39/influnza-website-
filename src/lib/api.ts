/**
 * Browser client for the Influnza REST API.
 *
 * The access token lives only in memory. The refresh token is an httpOnly
 * cookie set by the API, so every call uses `credentials: 'include'`.
 * A 401 triggers one silent refresh (shared by concurrent callers) and a retry.
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1';

export type Role = 'creator' | 'buyer' | 'admin';

export interface User {
  id: string;
  role: Role;
  status: 'pending' | 'active' | 'suspended';
  name: string;
  phone?: string;
  email?: string;
  phoneVerifiedAt?: string;
  emailVerifiedAt?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export interface Session {
  user: User;
  accessToken: string;
  accessTokenExpiresIn: number;
}

export interface OtpChallenge {
  channel: 'sms' | 'email';
  destination: string;
  purpose: 'register' | 'login';
  expiresInSeconds: number;
  resendAfterSeconds: number;
  devCode?: string;
}

export interface FieldError {
  path?: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: FieldError[] | Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Field-level messages from a VALIDATION_ERROR, keyed by field path. */
  get fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {};
    return Object.fromEntries(this.details.filter((d) => d.path).map((d) => [d.path as string, d.message]));
  }
}

let accessToken: string | null = null;
let refreshInFlight: Promise<Session | null> | null = null;
const listeners = new Set<(session: Session | null) => void>();

/** Subscribe to session changes caused by refreshes or forced sign-outs. */
export function onSessionChange(listener: (session: Session | null) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(session: Session | null) {
  for (const listener of listeners) listener(session);
}

export function setSession(session: Session | null) {
  accessToken = session?.accessToken ?? null;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Attach the access token and retry once after a refresh on 401. Default true. */
  auth?: boolean;
  signal?: AbortSignal;
}

async function send<T>(path: string, { method = 'GET', body, auth = true, signal }: RequestOptions): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'Could not reach Influnza. Check your connection and try again.');
  }

  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload?.error ?? {};
    throw new ApiError(
      response.status,
      error.code ?? 'REQUEST_FAILED',
      error.message ?? 'Something went wrong. Please try again.',
      error.details,
    );
  }
  return payload as T;
}

/** Exchanges the refresh cookie for a new access token. Concurrent callers share one request. */
export function refreshSession(): Promise<Session | null> {
  refreshInFlight ??= send<Session>('/auth/refresh', { method: 'POST', auth: false })
    .then((session) => {
      setSession(session);
      emit(session);
      return session;
    })
    .catch((error: ApiError) => {
      if (error.status === 401) {
        setSession(null);
        emit(null);
        return null;
      }
      throw error;
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return await send<T>(path, options);
  } catch (error) {
    const retryable = options.auth !== false && error instanceof ApiError && error.status === 401;
    if (!retryable) throw error;
    const session = await refreshSession();
    if (!session) throw error;
    return send<T>(path, options);
  }
}

export type VerificationStatus = 'unverified' | 'pending' | 'approved' | 'rejected';
export type ConnectionStatus = 'active' | 'revoked' | 'expired' | 'disconnected';

export interface Verification {
  status: VerificationStatus;
  method?: 'instagram_oauth' | 'manual';
  submittedAt?: string;
  reviewedAt?: string;
  reason?: string;
}

export interface ManualVerification {
  instagramHandle?: string;
  profileUrl?: string;
  followersClaimed?: number;
  note?: string;
  submittedAt?: string;
}

export interface InstagramConnection {
  id: string;
  status: ConnectionStatus;
  username?: string;
  name?: string;
  accountType?: string;
  profilePictureUrl?: string;
  followersCount?: number;
  followsCount?: number;
  mediaCount?: number;
  engagementRateBp?: number;
  avgLikes?: number;
  avgComments?: number;
  permissions: string[];
  insightsUnavailable?: boolean;
  connectedAt?: string;
  lastSyncedAt?: string;
  lastSyncError?: string;
  revokedReason?: string;
}

export interface InstagramMedia {
  igMediaId: string;
  caption?: string;
  mediaType?: string;
  mediaProductType?: string;
  permalink?: string;
  thumbnailUrl?: string;
  mediaUrl?: string;
  postedAt?: string;
  likeCount?: number;
  commentsCount?: number;
}

export interface InstagramStatus {
  provider: 'meta' | 'mock';
  connection: InstagramConnection | null;
  verification: Verification;
  manualVerification?: ManualVerification;
  recentMedia: InstagramMedia[];
  insights: { insights?: Record<string, number>; insightsPeriodDays?: number; capturedAt: string } | null;
}

export const instagramApi = {
  /** Returns Instagram's authorize URL; also sets the browser-nonce cookie. */
  connect: () => api<{ authorizeUrl: string }>('/instagram/connect'),
  status: () => api<InstagramStatus>('/instagram/status'),
  sync: () => api<{ queued: boolean; status: InstagramStatus }>('/instagram/sync', { method: 'POST' }),
  disconnect: () => api<void>('/instagram/disconnect', { method: 'POST' }),
};

export interface Niche {
  id: string;
  slug: string;
  name: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  minPricePaise: number;
  maxPricePaise: number;
}

export interface Catalog {
  niches: Niche[];
  serviceCategories: ServiceCategory[];
  languages: string[];
  states: string[];
}

export type ReviewStatus = 'draft' | 'submitted' | 'approved' | 'changes_requested' | 'rejected' | 'suspended';

export interface ProfileReview {
  status: ReviewStatus;
  reason?: string;
  submittedAt?: string;
  reviewedAt?: string;
  changedSinceApproval?: boolean;
  lastEditedAt?: string;
}

export interface CreatorProfile {
  id: string;
  userId: string;
  bio?: string;
  nicheIds: string[];
  city?: string;
  state?: string;
  languages: string[];
  review: ProfileReview;
  verification: Verification;
  manualVerification?: ManualVerification;
  /** From brands' ratings of completed orders */
  rating?: { average?: number; count: number };
}

export type CompletionKey = 'bio' | 'niches' | 'location' | 'languages' | 'services' | 'instagram';

export interface CreatorProfileView {
  profile: CreatorProfile;
  niches: Niche[];
  activeServices: number;
  completion: { items: Array<{ key: CompletionKey; label: string; done: boolean }>; percent: number; ready: boolean };
  visibility: { public: boolean; reasons: string[] };
}

export interface ProfileUpdate {
  bio?: string;
  nicheIds?: string[];
  city?: string;
  state?: string;
  languages?: string[];
}

export type ServiceStatus = 'active' | 'paused' | 'archived';

export interface CreatorService {
  id: string;
  categoryId: string;
  category?: { id: string; slug: string; name: string };
  title: string;
  description?: string;
  pricePaise: number;
  deliveryDays: number;
  revisionsIncluded: number;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceInput {
  categoryId: string;
  title: string;
  description?: string;
  pricePaise: number;
  deliveryDays: number;
  revisionsIncluded?: number;
}

export const catalogApi = {
  get: () => api<Catalog>('/catalog', { auth: false }),
};

export const creatorsApi = {
  me: () => api<CreatorProfileView>('/creators/me'),
  update: (body: ProfileUpdate) => api<CreatorProfileView>('/creators/me', { method: 'PUT', body }),
  submit: () => api<CreatorProfileView>('/creators/me/submit', { method: 'POST' }),
  submitManualVerification: (body: { instagramHandle: string; followersClaimed?: number; note?: string }) =>
    api<{ profile: unknown }>('/creators/me/manual-verification', { method: 'POST', body }),
};

export const servicesApi = {
  mine: () => api<{ data: CreatorService[]; limit: number }>('/creator-services/mine'),
  create: (body: ServiceInput) => api<{ service: CreatorService }>('/creator-services', { method: 'POST', body }),
  update: (id: string, body: Partial<ServiceInput>) =>
    api<{ service: CreatorService }>(`/creator-services/${id}`, { method: 'PUT', body }),
  setStatus: (id: string, status: 'active' | 'paused') =>
    api<{ service: CreatorService }>(`/creator-services/${id}/status`, { method: 'PATCH', body: { status } }),
  archive: (id: string) => api<void>(`/creator-services/${id}`, { method: 'DELETE' }),
};

export const authApi = {
  register: (body: { role: 'creator' | 'buyer'; name: string; phone?: string; email?: string }) =>
    api<{ otp: OtpChallenge }>('/auth/register', { method: 'POST', body, auth: false }),
  login: (body: { phone?: string; email?: string }) =>
    api<{ otp: OtpChallenge }>('/auth/login', { method: 'POST', body, auth: false }),
  verifyOtp: (body: { phone?: string; email?: string; purpose: 'register' | 'login'; code: string }) =>
    api<Session>('/auth/verify-otp', { method: 'POST', body, auth: false }),
  logout: () => api<void>('/auth/logout', { method: 'POST', auth: false }),
  me: () => api<{ user: User }>('/auth/me'),
};

// ---------------------------------------------------------------------------
// Cart, checkout and orders (Milestone 6A)
// ---------------------------------------------------------------------------

export interface CreatorBrief {
  id: string;
  name: string;
  username?: string;
  profilePictureUrl?: string;
}

export interface CartItem {
  serviceId: string;
  title: string;
  description?: string;
  category: { slug: string; name: string } | null;
  /** The price the brand pays (everything included) */
  pricePaise: number;
  /** Paid at checkout */
  bookingPaise: number;
  deliveryDays: number;
  revisionsIncluded: number;
  creator: CreatorBrief | null;
  available: boolean;
  unavailableReason?: string;
}

export interface Cart {
  items: CartItem[];
  /** Booking amount per service (a platform setting) */
  bookingAmountPaise: number;
  totalPaise: number;
  /** Booking amounts, charged at checkout */
  payNowPaise: number;
  /** Paid order by order after each creator accepts */
  payLaterPaise: number;
  maxItems: number;
}

export interface Brief {
  requirements: string;
  links?: string[];
}

export interface PaymentSummary {
  id: string;
  kind: 'booking' | 'balance';
  orderId?: string;
  status: 'created' | 'paid' | 'failed';
  amountPaise: number;
  paidAt?: string;
}

export interface CheckoutSession {
  payment: PaymentSummary;
  gateway: { provider: 'razorpay' | 'mock'; keyId: string; orderId: string; amountPaise: number; currency: 'INR' };
  prefill: { name?: string; email?: string; contact?: string };
}

export type OrderStatus =
  | 'awaiting_acceptance'
  | 'awaiting_payment'
  | 'in_progress'
  | 'draft_submitted'
  | 'revision_requested'
  | 'approved'
  | 'completed'
  | 'cancelled';

export type OrderAction =
  | 'accept'
  | 'decline'
  | 'pay_balance'
  | 'submit_draft'
  | 'submit_live_link'
  | 'approve'
  | 'request_revision'
  | 'cancel'
  | 'open_dispute'
  | 'dispute_message'
  | 'review';

export interface OrderSummary {
  id: string;
  number: string;
  status: OrderStatus;
  late: boolean;
  service: { title: string; category: { slug: string; name: string } };
  creator: CreatorBrief;
  buyer?: { id: string; name: string };
  /** Brands see what they pay: one price, everything included */
  pricePaise?: number;
  totalPaise?: number;
  bookingPaise?: number;
  balancePaise?: number;
  balancePaidAt?: string;
  paidPaise?: number;
  /** Brands, when the creator is late: what cancelling would refund */
  lateCancelRefundPaise?: number;
  /** Creators see what they earn, and whether it has been paid out */
  earningsPaise?: number;
  payoutStatus?: 'pending' | 'paid';
  payoutPaidAt?: string;
  acceptBy?: string;
  payBy?: string;
  deliverBy?: string;
  reviewBy?: string;
  postBy?: string;
  refundStatus?: 'pending' | 'processed' | 'failed';
  disputeStatus?: 'open' | 'resolved';
  /** The brand's rating, once given */
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DraftFile {
  index: number;
  name: string;
  contentType: string;
  sizeBytes: number;
}

export interface OrderDraft {
  id: string;
  /** A link, uploaded files, or both */
  url?: string;
  files: DraftFile[];
  note?: string;
  submittedAt: string;
  decision?: 'approved' | 'auto_approved' | 'revision_requested';
  feedback?: string;
  reviewedAt?: string;
}

export interface OrderDetail extends OrderSummary {
  buyer: { id: string; name: string };
  service: OrderSummary['service'] & {
    description?: string;
    deliveryDays: number;
    revisionsIncluded: number;
    requiresPosting: boolean;
    /** Set when the creator was hired from a campaign post */
    campaignId?: string;
  };
  brief: { requirements: string; links: string[] };
  revisionsUsed: number;
  drafts: OrderDraft[];
  livePostUrl?: string;
  dispute?: { id: string; status: 'open' | 'resolved'; openedAt: string };
  review?: { rating: number; at: string };
  /** Brands: payments with receipts */
  paymentId?: string;
  balancePaymentId?: string;
  acceptedAt?: string;
  approvedAt?: string;
  completedAt?: string;
  cancellation?: { reason: string; by: string; note?: string; at: string };
  refund?: {
    status: 'pending' | 'processed' | 'failed';
    amountPaise: number;
    requestedAt?: string;
    processedAt?: string;
  };
  events: Array<{ type: string; actor: string; at: string; note?: string }>;
  actions: OrderAction[];
}

export interface OrderList {
  data: OrderSummary[];
  counts: Partial<Record<OrderStatus, number>>;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const cartApi = {
  get: () => api<Cart>('/cart'),
  add: (serviceId: string) => api<Cart>('/cart/items', { method: 'POST', body: { serviceId } }),
  remove: (serviceId: string) => api<Cart>(`/cart/items/${serviceId}`, { method: 'DELETE' }),
};

export const checkoutApi = {
  create: (brief: Brief) => api<CheckoutSession>('/checkout', { method: 'POST', body: { brief } }),
  get: (id: string) => api<{ payment: PaymentSummary; orders: OrderSummary[] }>(`/checkout/${id}`),
  verify: (id: string, body: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) =>
    api<{ payment: PaymentSummary; orders: OrderSummary[] }>(`/checkout/${id}/verify`, { method: 'POST', body }),
  mockPay: (id: string) => api<{ payment: PaymentSummary; orders: OrderSummary[] }>(`/checkout/${id}/mock-pay`, { method: 'POST' }),
};

type OrderResult = Promise<{ order: OrderDetail }>;

export const ordersApi = {
  list: (query: { status?: string; page?: number } = {}) => {
    const params = new URLSearchParams();
    if (query.status) params.set('status', query.status);
    if (query.page && query.page > 1) params.set('page', String(query.page));
    const qs = params.toString();
    return api<OrderList>(`/orders${qs ? `?${qs}` : ''}`);
  },
  get: (id: string): OrderResult => api(`/orders/${id}`),
  accept: (id: string): OrderResult => api(`/orders/${id}/accept`, { method: 'POST' }),
  decline: (id: string, note?: string): OrderResult => api(`/orders/${id}/decline`, { method: 'POST', body: note ? { note } : {} }),
  submitDraft: (id: string, body: { url?: string; uploadIds?: string[]; note?: string }): OrderResult =>
    api(`/orders/${id}/drafts`, { method: 'POST', body }),
  startUpload: (id: string, body: { fileName: string; contentType: string; sizeBytes: number }) =>
    api<UploadSlot>(`/orders/${id}/uploads`, { method: 'POST', body }),
  fileLink: (id: string, draftId: string, index: number, download = false) =>
    api<FileLink>(`/orders/${id}/drafts/${draftId}/files/${index}${download ? '?download=true' : ''}`),
  dispute: (id: string) => api<{ dispute: Dispute | null }>(`/orders/${id}/dispute`),
  openDispute: (id: string, body: { reason: DisputeReason; description: string; links: string[] }) =>
    api<{ dispute: Dispute; order: OrderDetail }>(`/orders/${id}/dispute`, { method: 'POST', body }),
  disputeMessage: (id: string, body: { text: string; links: string[] }) =>
    api<{ dispute: Dispute }>(`/orders/${id}/dispute/messages`, { method: 'POST', body }),
  review: (id: string, body: { rating: number; comment?: string }) =>
    api<{ review: { id: string; rating: number; comment?: string } }>(`/orders/${id}/review`, { method: 'POST', body }),
  submitLive: (id: string, url: string): OrderResult => api(`/orders/${id}/live`, { method: 'POST', body: { url } }),
  approve: (id: string): OrderResult => api(`/orders/${id}/approve`, { method: 'POST' }),
  requestRevision: (id: string, feedback: string): OrderResult =>
    api(`/orders/${id}/request-revision`, { method: 'POST', body: { feedback } }),
  cancel: (id: string, note?: string): OrderResult => api(`/orders/${id}/cancel`, { method: 'POST', body: note ? { note } : {} }),
  /** Starts paying the balance; confirm with checkoutApi.verify / mockPay using payment.id */
  payBalance: (id: string) => api<CheckoutSession>(`/orders/${id}/pay`, { method: 'POST' }),
};

// ---------------------------------------------------------------------------
// Creator payouts
// ---------------------------------------------------------------------------

export interface PayoutAccount {
  method: 'bank' | 'upi';
  accountHolderName: string;
  accountLast4?: string;
  ifsc?: string;
  upiId?: string;
  updatedAt: string;
}

/** Bank accounts only for now (older UPI details can still be read). */
export type PayoutAccountInput = { method: 'bank'; accountHolderName: string; accountNumber: string; ifsc: string };

export interface Earnings {
  pendingPaise: number;
  inProgressPaise: number;
  paidPaise: number;
  pendingOrders: Array<{ id: string; number: string; title: string; pricePaise: number; completedAt: string }>;
  payouts: Array<{ id: string; amountPaise: number; orders: number; method: 'bank' | 'upi'; destination: string; reference: string; paidAt: string }>;
}

export const payoutsApi = {
  account: () => api<{ account: PayoutAccount | null }>('/payouts/account'),
  saveAccount: (body: PayoutAccountInput) => api<{ account: PayoutAccount }>('/payouts/account', { method: 'PUT', body }),
  earnings: () => api<Earnings>('/payouts/earnings'),
};

// ---------------------------------------------------------------------------
// Milestone 6B: uploads, disputes, notifications, receipts
// ---------------------------------------------------------------------------

export interface UploadSlot {
  upload: { id: string; fileName: string; contentType: string; sizeBytes: number };
  target: { url: string; method: 'PUT'; headers: Record<string, string>; expiresAt: string };
}

export interface FileLink {
  url: string;
  expiresAt: string;
  name: string;
  contentType: string;
  sizeBytes: number;
}

export type DisputeReason = 'not_delivered' | 'poor_quality' | 'not_as_briefed' | 'brand_unresponsive' | 'scope_change' | 'other';

export interface Dispute {
  id: string;
  orderId: string;
  orderNumber: string;
  status: 'open' | 'resolved';
  reason: DisputeReason;
  reasonLabel: string;
  openedBy: 'buyer' | 'creator';
  openedAt: string;
  messages: Array<{ id: string; by: 'buyer' | 'creator' | 'admin'; mine: boolean; text: string; links: string[]; at: string }>;
  resolution?: { outcome: 'continue' | 'complete' | 'refund'; refundPaise?: number; note?: string; at: string };
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  orderId?: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationPage {
  data: AppNotification[];
  unreadCount: number;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const notificationsApi = {
  list: (query: { unread?: boolean; page?: number; limit?: number } = {}) => {
    const params = new URLSearchParams();
    if (query.unread) params.set('unread', 'true');
    if (query.page && query.page > 1) params.set('page', String(query.page));
    if (query.limit) params.set('limit', String(query.limit));
    const qs = params.toString();
    return api<NotificationPage>(`/notifications${qs ? `?${qs}` : ''}`);
  },
  unreadCount: () => api<{ unreadCount: number }>('/notifications/unread-count'),
  read: (id: string) => api<{ notification: AppNotification; unreadCount: number }>(`/notifications/${id}/read`, { method: 'POST' }),
  readAll: () => api<{ updated: number; unreadCount: number }>('/notifications/read-all', { method: 'POST' }),
};

export interface Receipt {
  number: string;
  paymentId: string;
  kind: 'booking' | 'balance';
  issuedAt: string;
  business: { legalName: string; address?: string; email?: string; gstin?: string };
  billedTo: { name: string; email?: string; phone?: string };
  items: Array<{ orderId: string; orderNumber: string; description: string; orderTotalPaise: number; amountPaise: number }>;
  totalPaise: number;
  currency: 'INR';
  method?: string;
  provider: 'razorpay' | 'mock';
  gatewayPaymentId?: string;
  refunds: Array<{ orderNumber: string; amountPaise: number; status: string; processedAt?: string }>;
  note: string;
}

export const receiptsApi = {
  get: (paymentId: string) => api<{ receipt: Receipt }>(`/receipts/${paymentId}`),
};

// ---------------------------------------------------------------------------
// Campaign posts: brands post a requirement, listed creators apply
// ---------------------------------------------------------------------------

export type CampaignStatus = 'pending_review' | 'open' | 'rejected' | 'closed';
export type ApplicationStatus = 'applied' | 'shortlisted' | 'declined' | 'withdrawn' | 'hired';

interface CampaignBase {
  id: string;
  title: string;
  category: { slug: string; name: string } | null;
  niches: Array<{ slug: string; name: string }>;
  city?: string;
  languages: string[];
  applyBy: string;
  creatorsNeeded: number;
  hiredCount: number;
  applicationsCount: number;
  createdAt: string;
  acceptingApplications: boolean;
  description?: string;
  links?: string[];
}

/** A post as its brand sees it. Budgets are what the brand pays. */
export interface OwnCampaign extends CampaignBase {
  status: CampaignStatus;
  budgetMinPaise?: number;
  budgetMaxPaise?: number;
  submittedAt: string;
  approvedAt?: string;
  rejection?: { reason?: string; at?: string };
  closed?: { reason?: 'brand' | 'admin' | 'filled'; note?: string; at?: string };
  /** List only: applications waiting for a decision */
  awaitingDecision?: number;
}

export interface CampaignApplicant {
  id: string;
  status: ApplicationStatus;
  creator: CreatorBrief & { city?: string; rating: { average?: number; count: number }; listed: boolean };
  /** What the brand pays, everything included */
  pricePaise: number;
  deliveryDays: number;
  revisionsIncluded: number;
  pitch: string;
  declineNote?: string;
  orderId?: string;
  createdAt: string;
}

export interface MyApplication {
  id: string;
  status: ApplicationStatus;
  /** The creator's own price (what they earn) */
  pricePaise: number;
  deliveryDays: number;
  revisionsIncluded: number;
  pitch: string;
  declineNote?: string;
  orderId?: string;
  createdAt: string;
  updatedAt: string;
}

/** A post as a creator sees it. The budget is in what the creator would earn. */
export interface OpenCampaign extends CampaignBase {
  brand: { name: string };
  closed: boolean;
  budget?: { minPaise?: number; maxPaise?: number };
  myApplication?: MyApplication;
}

export interface CampaignInput {
  title: string;
  categoryId: string;
  description: string;
  links: string[];
  nicheIds: string[];
  city?: string;
  languages: string[];
  budgetMinPaise?: number;
  budgetMaxPaise?: number;
  applyBy: string;
  creatorsNeeded: number;
}

export interface ApplicationInput {
  pricePaise: number;
  deliveryDays: number;
  revisionsIncluded: number;
  pitch: string;
}

type Paged<T> = { data: T[]; pagination: { page: number; limit: number; total: number; totalPages: number } };

function withQuery(path: string, query: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '' && !(key === 'page' && value === 1)) params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export const campaignsApi = {
  // Brands
  create: (body: CampaignInput) => api<{ campaign: OwnCampaign }>('/campaigns', { method: 'POST', body }),
  mine: (query: { status?: CampaignStatus; page?: number } = {}) => api<Paged<OwnCampaign>>(withQuery('/campaigns/mine', query)),
  getMine: (id: string) => api<{ campaign: OwnCampaign; applications: CampaignApplicant[] }>(`/campaigns/mine/${id}`),
  update: (id: string, body: CampaignInput) => api<{ campaign: OwnCampaign }>(`/campaigns/mine/${id}`, { method: 'PUT', body }),
  close: (id: string) => api<{ campaign: OwnCampaign }>(`/campaigns/mine/${id}/close`, { method: 'POST' }),
  decide: (applicationId: string, body: { status: 'shortlisted' | 'declined'; note?: string }) =>
    api<{ application: { id: string; status: ApplicationStatus; declineNote?: string } }>(`/campaigns/applications/${applicationId}`, { method: 'PATCH', body }),
  /** Starts the booking payment; confirm with checkoutApi.verify / mockPay using payment.id */
  hire: (applicationId: string) => api<CheckoutSession>(`/campaigns/applications/${applicationId}/hire`, { method: 'POST' }),
  // Creators
  open: (query: { category?: string; niche?: string; q?: string; page?: number } = {}) => api<Paged<OpenCampaign>>(withQuery('/campaigns/open', query)),
  getOpen: (id: string) => api<{ campaign: OpenCampaign }>(`/campaigns/open/${id}`),
  apply: (id: string, body: ApplicationInput) => api<{ application: MyApplication }>(`/campaigns/open/${id}/applications`, { method: 'POST', body }),
  myApplications: (query: { page?: number } = {}) =>
    api<Paged<MyApplication & { campaign: { id: string; title: string; category: { slug: string; name: string } | null; brand: { name: string }; closed: boolean } | null }>>(
      withQuery('/campaigns/my-applications', query),
    ),
  updateApplication: (id: string, body: ApplicationInput) => api<{ application: MyApplication }>(`/campaigns/my-applications/${id}`, { method: 'PUT', body }),
  withdraw: (id: string) => api<{ application: MyApplication }>(`/campaigns/my-applications/${id}/withdraw`, { method: 'POST' }),
};

// ---------------------------------------------------------------------------
// Contact page
// ---------------------------------------------------------------------------

export interface ContactInfo {
  legalName: string;
  address?: string;
  email?: string;
  topics: Array<{ value: string; label: string }>;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  /** Honeypot: always empty for people */
  website?: string;
}

export const contactApi = {
  info: () => api<ContactInfo>('/contact', { auth: false }),
  send: (body: ContactMessageInput) => api<{ message: { id: string; createdAt: string } }>('/contact', { method: 'POST', body, auth: false }),
};
