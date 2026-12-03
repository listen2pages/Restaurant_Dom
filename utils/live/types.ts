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
  unit_price: number;
  quantity: number;
  line_total: number;
  notes: string;
};

export type LiveOrder = {
  id: string;
  order_number: number;
  table_id: string;
  table_number?: string;
  session_id: string;
  round_number: number;
  guest_name: string;
  customer_notes: string;
  status: OrderStatus;
  decline_reason: string;
  subtotal: number;
  created_at: string;
  updated_at: string;
  items: LiveOrderItem[];
};

export type LiveSession = {
  id: string;
  table_id: string;
  session_code: string;
  guest_count: number;
  status: SessionStatus;
  waiter_called_at: string | null;
  waiter_ack_at: string | null;
  waiter_ack_note: string;
  bill_requested_at: string | null;
  paid_at: string | null;
  payment_method: PaymentMethod;
  opened_at: string;
  closed_at: string | null;
  updated_at: string;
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
