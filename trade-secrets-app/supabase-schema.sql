-- Trade Secrets Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Politicians table
CREATE TABLE IF NOT EXISTS politicians (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  party TEXT,
  position TEXT,
  state TEXT,
  constituency TEXT,
  source_link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stocks table
CREATE TABLE IF NOT EXISTS stocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticker TEXT NOT NULL,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  sector TEXT,
  industry TEXT,
  exchange TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Holdings table
CREATE TABLE IF NOT EXISTS holdings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  politician_id UUID NOT NULL REFERENCES politicians(id) ON DELETE CASCADE,
  stock_id UUID NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  value DECIMAL(15,2) NOT NULL CHECK (value >= 0),
  quantity INTEGER CHECK (quantity >= 0),
  transaction_type TEXT,
  source TEXT NOT NULL,
  disclosed_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(politician_id, stock_id, year)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_politicians_country ON politicians(country);
CREATE INDEX IF NOT EXISTS idx_politicians_name ON politicians(name);
CREATE INDEX IF NOT EXISTS idx_stocks_ticker ON stocks(ticker);
CREATE INDEX IF NOT EXISTS idx_stocks_country ON stocks(country);
CREATE INDEX IF NOT EXISTS idx_holdings_politician_id ON holdings(politician_id);
CREATE INDEX IF NOT EXISTS idx_holdings_stock_id ON holdings(stock_id);
CREATE INDEX IF NOT EXISTS idx_holdings_year ON holdings(year);

-- Row Level Security (RLS) - Public read access, authenticated write access
ALTER TABLE politicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE stocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

-- Policies (adjust based on your needs)
CREATE POLICY "Public read access for politicians" ON politicians FOR SELECT USING (true);
CREATE POLICY "Public read access for stocks" ON stocks FOR SELECT USING (true);
CREATE POLICY "Public read access for holdings" ON holdings FOR SELECT USING (true);

-- Allow authenticated users to insert/update (adjust based on your auth requirements)
CREATE POLICY "Authenticated users can insert politicians" ON politicians FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert stocks" ON stocks FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert holdings" ON holdings FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Functions for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
CREATE TRIGGER update_politicians_updated_at BEFORE UPDATE ON politicians FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_stocks_updated_at BEFORE UPDATE ON stocks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_holdings_updated_at BEFORE UPDATE ON holdings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
