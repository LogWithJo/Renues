export type Database = {
  public: {
    Tables: {
      user_settings: {
        Row: UserSettings;
        Insert: UserSettingsInsert;
        Update: UserSettingsUpdate;
        Relationships: [];
      };
      subscriptions: {
        Row: Subscription;
        Insert: SubscriptionInsert;
        Update: SubscriptionUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      subscription_status: SubscriptionStatus;
      billing_interval: BillingInterval;
    };
    CompositeTypes: Record<string, never>;
  };
};
export type SubscriptionStatus = 'active' | 'paused' | 'canceled';
export type BillingInterval = 'monthly' | 'annual';
export type Currency = 'EGP' | 'USD';
export type Subscription = {
  id: string;
  user_id: string;
  name: string;
  category: string;
  amount: number;
  currency: Currency;
  billing_interval: BillingInterval;
  billing_day: number;
  status: SubscriptionStatus;
  start_date: string;
  icon_preset: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
export type SubscriptionInsert = Omit<
  Subscription,
  'id' | 'created_at' | 'updated_at'
> &
  Partial<Pick<Subscription, 'id' | 'created_at' | 'updated_at'>>;
export type SubscriptionUpdate = Partial<Omit<SubscriptionInsert, 'user_id'>>;
export type UserSettings = {
  user_id: string;
  monthly_reset_day: number;
  display_currency: Currency;
  usd_to_egp_rate: number;
  created_at: string;
  updated_at: string;
};
export type UserSettingsInsert = Omit<
  UserSettings,
  'created_at' | 'updated_at'
> &
  Partial<Pick<UserSettings, 'created_at' | 'updated_at'>>;
export type UserSettingsUpdate = Partial<Omit<UserSettingsInsert, 'user_id'>>;
