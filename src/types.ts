export interface Station {
  code: string;
  name: string;
  city: string;
  state: string;
}

export interface TrainClass {
  code: string;
  name: string;
  fare: number;
  available: number;
}

export interface Train {
  number: string;
  name: string;
  type: string;
  source_code: string;
  dest_code: string;
  dep_time: string;
  arr_time: string;
  duration_min: number;
  running_days: number;
  classes: TrainClass[];
  pantry: boolean;
}

export interface TrainStop {
  id: string;
  train_number: string;
  station_code: string;
  seq: number;
  arr_time: string | null;
  dep_time: string | null;
  distance_km: number;
  platform: number | null;
}

export interface Passenger {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  berth_pref: 'Lower' | 'Middle' | 'Upper' | 'Side Lower' | 'Side Upper' | 'No Preference';
  status: 'Confirmed' | 'Waitlist' | 'RAC';
  berth: string | null;
}

export interface Booking {
  id: string;
  pnr: string;
  user_id: string;
  train_number: string;
  train_name: string;
  from_code: string;
  to_code: string;
  travel_date: string;
  class_code: string;
  quota: string;
  passengers: Passenger[];
  total_fare: number;
  status: 'Confirmed' | 'Waitlist' | 'RAC' | 'Cancelled';
  payment_status: 'Pending' | 'Paid' | 'Refunded';
  created_at: string;
}

export interface WishlistRoute {
  id: string;
  user_id: string;
  from_code: string;
  to_code: string;
  created_at: string;
}

export interface RecentSearch {
  id: string;
  user_id: string;
  from_code: string;
  to_code: string;
  travel_date: string;
  created_at: string;
}

export type ClassCode = 'SL' | '3A' | '2A' | '1A' | 'CC' | 'EC';
export type Quota = 'General' | 'Tatkal' | 'Premium Tatkal' | 'Ladies' | 'Senior Citizen';

export const CLASS_NAMES: Record<string, string> = {
  SL: 'Sleeper',
  '3A': 'AC 3 Tier',
  '2A': 'AC 2 Tier',
  '1A': 'AC First Class',
  CC: 'Chair Car',
  EC: 'Exec Chair Car',
};

export const QUOTAS: Quota[] = ['General', 'Tatkal', 'Premium Tatkal', 'Ladies', 'Senior Citizen'];

export const TRAIN_TYPES = ['Rajdhani', 'Shatabdi', 'Superfast', 'Express', 'Duronto', 'Garib Rath'];

export const BERTH_PREFERENCES = [
  'No Preference',
  'Lower',
  'Middle',
  'Upper',
  'Side Lower',
  'Side Upper',
] as const;
