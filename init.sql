-- =====================================================
-- Airport Management & Flight Ticketing System
-- Supabase PostgreSQL Schema + RLS Policies
-- =====================================================

-- 1. ENUMS
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE flight_status AS ENUM ('scheduled', 'boarding', 'in_air', 'landed', 'delayed', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'refunded');

-- 2. TABLES

-- Profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'user',
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  avatar_url TEXT,
  frequent_flyer_points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Flights table
CREATE TABLE flights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_number TEXT NOT NULL UNIQUE,
  airline TEXT NOT NULL DEFAULT 'SkyWay Airlines',
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  origin_code TEXT NOT NULL DEFAULT '',
  destination_code TEXT NOT NULL DEFAULT '',
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  base_price NUMERIC(10, 2) NOT NULL,
  total_seats INTEGER NOT NULL DEFAULT 180,
  status flight_status NOT NULL DEFAULT 'scheduled',
  gate TEXT,
  aircraft_type TEXT DEFAULT 'Boeing 737',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
  seat_number TEXT NOT NULL,
  passenger_name TEXT NOT NULL DEFAULT '',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  total_amount NUMERIC(10, 2) NOT NULL,
  stripe_session_id TEXT,
  booking_reference TEXT NOT NULL DEFAULT upper(substr(md5(random()::text), 1, 6)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(flight_id, seat_number)
);

-- 3. INDEXES
CREATE INDEX idx_flights_status ON flights(status);
CREATE INDEX idx_flights_departure ON flights(departure_time);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_flight ON bookings(flight_id);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);

-- 4. ROW LEVEL SECURITY

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- == PROFILES POLICIES ==
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- == FLIGHTS POLICIES ==
-- Anyone can read flights (including unauthenticated)
CREATE POLICY "Anyone can read flights"
  ON flights FOR SELECT
  USING (true);

-- Only admins can insert flights
CREATE POLICY "Admins can insert flights"
  ON flights FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can update flights
CREATE POLICY "Admins can update flights"
  ON flights FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can delete flights
CREATE POLICY "Admins can delete flights"
  ON flights FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- == BOOKINGS POLICIES ==
-- Users can read their own bookings
CREATE POLICY "Users can read own bookings"
  ON bookings FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can read all bookings
CREATE POLICY "Admins can read all bookings"
  ON bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can create their own bookings
CREATE POLICY "Users can create own bookings"
  ON bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admins can update all bookings
CREATE POLICY "Admins can update all bookings"
  ON bookings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 5. FUNCTIONS & TRIGGERS

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER flights_updated_at
  BEFORE UPDATE ON flights
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. SEED DATA (Optional sample flights)
INSERT INTO flights (flight_number, airline, origin, destination, origin_code, destination_code, departure_time, arrival_time, base_price, total_seats, status, gate, aircraft_type) VALUES
  ('SW-1001', 'SkyWay Airlines', 'New York', 'London', 'JFK', 'LHR', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 7 hours', 549.99, 180, 'scheduled', 'A12', 'Boeing 777'),
  ('SW-1002', 'SkyWay Airlines', 'Los Angeles', 'Tokyo', 'LAX', 'NRT', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days 11 hours', 879.99, 200, 'scheduled', 'B7', 'Airbus A380'),
  ('SW-1003', 'SkyWay Airlines', 'San Francisco', 'Paris', 'SFO', 'CDG', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 10 hours', 649.99, 160, 'boarding', 'C3', 'Boeing 787'),
  ('SW-1004', 'SkyWay Airlines', 'Chicago', 'Dubai', 'ORD', 'DXB', NOW() + INTERVAL '4 days', NOW() + INTERVAL '4 days 13 hours', 999.99, 220, 'scheduled', 'D5', 'Airbus A350'),
  ('SW-1005', 'SkyWay Airlines', 'Miami', 'São Paulo', 'MIA', 'GRU', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 8 hours', 429.99, 150, 'delayed', 'E9', 'Boeing 737');
