export type TableShape = 'round' | 'square' | 'rect';
export type TableStatus = 'available' | 'reserved' | 'occupied' | 'blocked';
export type SessionStatus = 'open' | 'bill_requested' | 'paid' | 'closed';
export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'declined';
export type PaymentMethod = 'counter' | 'cash' | 'card';
export type KitRequestStatus = 'requested' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';

export type FloorElementKind = 'window' | 'wall' | 'counter' | 'bar' | 'entrance';

export type FloorElement = {
  id: string;
  kind: FloorElementKind;
  label: string;
  floor_name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vertical?: boolean;
};

export type LiveVenue = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  currency: string;
  logo_path: string | null;
  logo_url: string | null;
  cover_path: string | null;
  cover_url: string | null;
  wifi_ssid: string;
  wifi_password: string;
  review_url: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  floors: string[];
  floor_elements: FloorElement[];
  is_active: boolean;
};

export type LiveTable = {
  id: string;
  venue_id: string;
  table_number: string;
  label: string;
  token: string;
  seats: number;
  shape: TableShape;
  floor_name: string;
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  status: TableStatus;
  reserved_name: string;
  reserved_time: string;
  created_at: string;
};

export type LiveMenuItem = {
  id: string;
  name: string;
  category: string;
  sale_price: number;
  description: string;
  allergens: string[];
  diet: string;
  prep_minutes: number | null;
  image_path: string | null;
  image_url: string | null;
  is_sold_out: boolean;
  is_visible: boolean;
  sort_order: number;
  kitchen_status: string;
};

export type LiveOrderItem = {
  id: string;
  order_id: string;
  dish_id: string | null;
  dish_name: string;
  category?: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  vat_rate?: number | null;
  net_total?: number | null;
  vat_amount?: number | null;
  prep_target_minutes?: number | null;
  notes: string;
};

export type OrderSource = 'guest_qr_nfc' | 'staff_manual';

export type LiveOrder = {
  id: string;
  order_number: number;
  table_id: string;
  table_number?: string;
  session_id: string;
  round_number: number;
  guest_name: string;
  customer_notes: string;
  order_source?: OrderSource;
  handled_by_name?: string;
  status: OrderStatus;
  decline_reason: string;
  subtotal: number;
  accepted_at?: string | null;
  preparing_started_at?: string | null;
  ready_at?: string | null;
  served_at?: string | null;
  declined_at?: string | null;
  created_at: string;
  updated_at: string;
  items: LiveOrderItem[];
};

export type LiveSession = {
  id: string;
  table_id: string;
  table_number?: string;
  floor_name?: string;
  session_code: string;
  guest_count: number;
  status: SessionStatus;
  waiter_called_at: string | null;
  waiter_ack_at: string | null;
  waiter_ack_note: string;
  waiter_call_count?: number;
  waiter_ack_count?: number;
  total_waiter_response_sec?: number;
  bill_requested_at: string | null;
  paid_at: string | null;
  payment_method: PaymentMethod;
  opened_at: string;
  closed_at: string | null;
  updated_at: string;
};

export type LiveEventType =
  | 'hub_open'
  | 'menu_view'
  | 'wifi_copy'
  | 'review_click'
  | 'order_placed'
  | 'waiter_called'
  | 'waiter_acked'
  | 'bill_requested'
  | 'session_paid'
  | 'session_closed';

export type DishPrepStat = {
  dishName: string;
  category: string;
  ordersCount: number;
  avgPrepMinutes: number;
  targetMinutes: number | null;
};

export type TablePerformanceStat = {
  tableNumber: string;
  floorName: string;
  sessions: number;
  orders: number;
  revenue: number;
  avgDwellMinutes: number | null;
};

export type LiveOpsInsights = {
  totalSessions: number;
  openSessionsCount: number;
  totalOrders: number;
  declinedOrders: number;
  declineRate: number | null;
  avgConfirmMinutes: number | null;
  avgQueueMinutes: number | null;
  avgPrepMinutes: number | null;
  avgRunnerMinutes: number | null;
  avgTotalWaitMinutes: number | null;
  avgDwellMinutes: number | null;
  multiRoundRate: number | null;
  extraRoundRevenue: number;
  avgRoundsPerSession: number | null;
  waiterCallsTotal: number;
  avgWaiterResponseSec: number | null;
  hubScans: number;
  menuViews: number;
  wifiCopies: number;
  reviewClicks: number;
  scanToOrderRate: number | null;
  slowestDishes: DishPrepStat[];
  tablePerformance: TablePerformanceStat[];
};

export type LiveAnalyticsPayload = {
  period: string;
  currency: string;
  venueName: string;
  cached: boolean;
  computedAt: string;
  hasData: boolean;
  report: import('@/utils/panel/types').Report | null;
  insights: LiveOpsInsights;
};

export type LiveKitRequest = {
  id: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  shipping_address: string;
  city: string;
  postal_code: string;
  country: string;
  table_count: number;
  notes: string;
  status: KitRequestStatus;
  created_at: string;
};

export type LiveDashboardState = {
  userId: string;
  siteUrl: string;
  venue: LiveVenue;
  tables: LiveTable[];
  sessions: LiveSession[];
  orders: LiveOrder[];
  menu: LiveMenuItem[];
  kitRequests: LiveKitRequest[];
};

export type PublicVenueInfo = {
  slug: string;
  name: string;
  tagline: string;
  currency: string;
  logo_url: string | null;
  cover_url: string | null;
  wifi_ssid: string;
  wifi_password: string;
  review_url: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
};

export type PublicTableInfo = {
  id: string;
  table_number: string;
  label: string;
  token: string;
  seats: number;
  status: TableStatus;
};

export type GuestTablePayload = {
  venue: PublicVenueInfo;
  table: PublicTableInfo;
  session: (LiveSession & { tab_total: number; orders: LiveOrder[] }) | null;
  menu: LiveMenuItem[];
};
