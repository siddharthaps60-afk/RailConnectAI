/*
# RailConnect AI — Core Schema

## Overview
Builds the data layer for a train ticket booking platform (IRCTC-style) with
multi-user auth. Trains, stations and routes are shared reference data;
bookings, wishlist, and recent searches are per-user.

## New Tables

1. `stations`
   - `code` (text, PK, e.g. "NDLS") — station code
   - `name` (text) — station name
   - `city` (text) — city
   - `state` (text) — state

2. `trains`
   - `number` (text, PK, e.g. "12951") — train number
   - `name` (text) — train name
   - `type` (text) — Express / Superfast / Rajdhani / Shatabdi / Duronto etc.
   - `source_code` (text FK stations.code) — origin station
   - `dest_code` (text FK stations.code) — destination station
   - `dep_time` (text) — departure time HH:MM
   - `arr_time` (text) — arrival time HH:MM next-day aware via duration_min
   - `duration_min` (int) — journey duration in minutes
   - `running_days` (int 0-127 bitmask, Sun=1..Sat=64) — days of week
   - `classes` (jsonb) — array of {code, name, fare, available}
   - `pantry` (boolean) — has pantry car

3. `train_stops`
   - `id` (uuid PK)
   - `train_number` (text FK trains.number)
   - `station_code` (text FK stations.code)
   - `seq` (int) — stop sequence
   - `arr_time`, `dep_time` (text)
   - `distance_km` (int) — distance from origin
   - `platform` (int) — platform number

4. `bookings`
   - `id` (uuid PK)
   - `pnr` (text, unique) — 10-digit PNR
   - `user_id` (uuid FK auth.users, default auth.uid())
   - `train_number` (text FK trains.number)
   - `train_name` (text) — denormalized snapshot
   - `from_code`, `to_code` (text) — boarding / alighting station codes
   - `travel_date` (date) — date of journey
   - `class_code` (text) — booked class
   - `quota` (text) — General / Tatkal / Premium Tatkal / Ladies / Senior Citizen
   - `passengers` (jsonb) — array of {name, age, gender, berth_pref, status, berth}
   - `total_fare` (numeric)
   - `status` (text) — Confirmed / Waitlist / RAC / Cancelled
   - `payment_status` (text) — Pending / Paid / Refunded
   - `created_at` (timestamptz)

5. `wishlist_routes`
   - `id` (uuid PK)
   - `user_id` (uuid FK auth.users, default auth.uid())
   - `from_code`, `to_code` (text)
   - `created_at` (timestamptz)

6. `recent_searches`
   - `id` (uuid PK)
   - `user_id` (uuid FK auth.users, default auth.uid())
   - `from_code`, `to_code` (text)
   - `travel_date` (date)
   - `created_at` (timestamptz)

## Security (RLS)
- `stations`, `trains`, `train_stops`: public read for anon + authenticated (reference data). No writes from anon.
- `bookings`, `wishlist_routes`, `recent_searches`: owner-scoped CRUD via auth.uid() = user_id. user_id defaults to auth.uid() so client inserts omitting user_id succeed.

## Notes
1. Trains/classes use jsonb for classes to keep fare + availability flexible per class.
2. Booking PNR generated client-side (random 10 digits) but stored uniquely.
3. All FKs cascade on station/train delete for reference integrity.
*/

-- Stations
CREATE TABLE IF NOT EXISTS stations (
  code text PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  state text NOT NULL
);

-- Trains
CREATE TABLE IF NOT EXISTS trains (
  number text PRIMARY KEY,
  name text NOT NULL,
  type text NOT NULL,
  source_code text NOT NULL REFERENCES stations(code) ON DELETE CASCADE,
  dest_code text NOT NULL REFERENCES stations(code) ON DELETE CASCADE,
  dep_time text NOT NULL,
  arr_time text NOT NULL,
  duration_min int NOT NULL,
  running_days int NOT NULL DEFAULT 127,
  classes jsonb NOT NULL DEFAULT '[]'::jsonb,
  pantry boolean NOT NULL DEFAULT false
);

-- Train stops (for live status / route)
CREATE TABLE IF NOT EXISTS train_stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  train_number text NOT NULL REFERENCES trains(number) ON DELETE CASCADE,
  station_code text NOT NULL REFERENCES stations(code) ON DELETE CASCADE,
  seq int NOT NULL,
  arr_time text,
  dep_time text,
  distance_km int NOT NULL DEFAULT 0,
  platform int
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pnr text UNIQUE NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  train_number text NOT NULL,
  train_name text NOT NULL,
  from_code text NOT NULL,
  to_code text NOT NULL,
  travel_date date NOT NULL,
  class_code text NOT NULL,
  quota text NOT NULL DEFAULT 'General',
  passengers jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_fare numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Confirmed',
  payment_status text NOT NULL DEFAULT 'Pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Wishlist routes
CREATE TABLE IF NOT EXISTS wishlist_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  from_code text NOT NULL,
  to_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Recent searches
CREATE TABLE IF NOT EXISTS recent_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  from_code text NOT NULL,
  to_code text NOT NULL,
  travel_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE trains ENABLE ROW LEVEL SECURITY;
ALTER TABLE train_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recent_searches ENABLE ROW LEVEL SECURITY;

-- Public reference data (read-only)
DROP POLICY IF EXISTS "pub_select_stations" ON stations;
CREATE POLICY "pub_select_stations" ON stations FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "pub_select_trains" ON trains;
CREATE POLICY "pub_select_trains" ON trains FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "pub_select_train_stops" ON train_stops;
CREATE POLICY "pub_select_train_stops" ON train_stops FOR SELECT TO anon, authenticated USING (true);

-- Bookings owner-scoped
DROP POLICY IF EXISTS "select_own_bookings" ON bookings;
CREATE POLICY "select_own_bookings" ON bookings FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_bookings" ON bookings;
CREATE POLICY "insert_own_bookings" ON bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_bookings" ON bookings;
CREATE POLICY "update_own_bookings" ON bookings FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_bookings" ON bookings;
CREATE POLICY "delete_own_bookings" ON bookings FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Wishlist owner-scoped
DROP POLICY IF EXISTS "select_own_wishlist" ON wishlist_routes;
CREATE POLICY "select_own_wishlist" ON wishlist_routes FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_wishlist" ON wishlist_routes;
CREATE POLICY "insert_own_wishlist" ON wishlist_routes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_wishlist" ON wishlist_routes;
CREATE POLICY "delete_own_wishlist" ON wishlist_routes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Recent searches owner-scoped
DROP POLICY IF EXISTS "select_own_searches" ON recent_searches;
CREATE POLICY "select_own_searches" ON recent_searches FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_searches" ON recent_searches;
CREATE POLICY "insert_own_searches" ON recent_searches FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_searches" ON recent_searches;
CREATE POLICY "delete_own_searches" ON recent_searches FOR DELETE TO authenticated USING (auth.uid() = user_id);
