export type AccountMembershipRole = "owner" | "admin" | "billing" | "viewer";

export type AccountStatus =
  | "lead"
  | "active"
  | "past_due"
  | "suspended"
  | "cancelled";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "paused"
  | "cancelled"
  | "expired"
  | "canceled"
  | "unpaid";

export interface AuthUser {
  userId: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  roles: string;
}

export interface AccountMembership {
  accountId: string;
  role: AccountMembershipRole;
  accountName?: string;
  tradeName?: string;
}

export interface MerchantAuthUser extends AuthUser {
  memberships: AccountMembership[];
}

export interface LoginResponse {
  token: string;
  expiresIn?: number;
  user: Record<string, unknown>;
  memberships?: AccountMembership[];
  userPreferences?: Record<string, unknown>;
}

export interface MerchantMeResponse {
  user: Record<string, unknown>;
  memberships: AccountMembership[];
}

export interface PlatformAccount {
  id: string;
  legalName: string;
  tradeName?: string;
  taxId?: string;
  billingEmail: string;
  phone?: string;
  countryCode?: string;
  status: AccountStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Store {
  id: string;
  accountId: string;
  slug: string;
  nombreComercial: string;
  nombreCorto?: string;
  descripcion?: string;
  rif?: string;
  email: string;
  telefono?: string;
  direccion?: string;
  timezone?: string;
  shortUrl?: string;
  photoUrl?: string;
  facebookPixelId?: string;
  coloresJson?: Record<string, string>;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}
