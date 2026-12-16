export type UserRole = 'user' | 'seller' | 'admin';

export type SellerStatus = 'pending' | 'approved' | 'rejected';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sellerStatus?: SellerStatus;
  profileImage?: string;
}

export type NavRoute =
  | '/'
  | '/listings'
  | '/categories'
  | '/about'
  | '/contact'
  | '/login'
  | '/register'
  | '/dashboard/user'
  | '/dashboard/seller'
  | '/dashboard/admin'
  | '/dashboard/seller/listings'
  | '/dashboard/orders'
  | '/dashboard/profile';