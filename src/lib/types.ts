export type UserRole = 'admin' | 'member';
export type ServiceType = 'topup' | 'joki';
export type PaymentStatus = 'unpaid' | 'waiting_verification' | 'paid';
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export type JokiMode = 'login' | 'gendong';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface ServiceCategory {
  id: number;
  name: string;
  slug: string;
  service_type: ServiceType;
  description: string;
  is_active: boolean;
}

export interface PackageItem {
  id: number;
  category_id: number;
  code: string;
  name: string;
  service_type: ServiceType;
  diamond_amount: number | null;
  rank_target: string | null;
  price: number;
  estimated_time: string;
  badge_label: string | null;
  is_active: boolean;
  created_at: string;
}

export interface VoucherItem {
  id: number;
  code: string;
  name: string;
  discount_percent: number;
  min_order: number;
  max_discount: number | null;
  quota: number;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
}

export interface OrderRecord {
  id: number;
  invoice_number: string;
  user_id: number | null;
  user_name?: string;
  user_email?: string;
  user_phone?: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  package_id: number;
  package_name: string;
  service_type: ServiceType;
  mlbb_user_id: string | null;
  mlbb_zone_id: string | null;
  mlbb_nickname: string | null;
  joki_mode?: JokiMode | null;
  joki_login_via: string | null;
  joki_account_id: string | null;
  joki_password_note: string | null;
  joki_request_hero: string | null;
  custom_note?: string | null;
  quantity: number;
  unit_price: number;
  subtotal: number;
  voucher_code: string | null;
  discount_amount: number;
  total_amount: number;
  payment_method: string;
  payment_code: string;
  payment_proof_note?: string | null;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  paid_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface JokiProgressLog {
  id: number;
  order_id: number;
  updated_by: number;
  updater_name?: string;
  current_rank: string;
  stars_gained: number;
  win_rate_note: string | null;
  note: string;
  created_at: string;
}

export interface ReviewItem {
  id: number;
  order_id: number;
  user_id: number | null;
  user_name?: string;
  guest_name?: string | null;
  package_id: number;
  package_name?: string;
  rating: number;
  comment: string;
  admin_reply: string | null;
  created_at: string;
}
