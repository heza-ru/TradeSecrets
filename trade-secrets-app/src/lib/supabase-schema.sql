-- Supabase Database Schema for Trade Secrets App
-- Run this in your Supabase SQL Editor to create the required tables

-- Enable Row Level Security
-- Note: RLS is enabled by default in Supabase, so we need to create policies

-- Stock Cache Table for storing cached stock data
CREATE TABLE IF NOT EXISTS public.stock_cache (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    symbol TEXT NOT NULL,
    name TEXT NOT NULL,
    price DECIMAL(10, 4) NOT NULL,
    change DECIMAL(10, 4) NOT NULL,
    change_percent DECIMAL(8, 4) NOT NULL,
    volume BIGINT NOT NULL,
    market_cap BIGINT DEFAULT 0,
    fetched_at_gmt TIMESTAMPTZ NOT NULL,
    last_updated TIMESTAMPTZ NOT NULL,
    user_ip TEXT,
    user_timezone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_stock_cache_symbol ON public.stock_cache(symbol);
CREATE INDEX IF NOT EXISTS idx_stock_cache_fetched_at ON public.stock_cache(fetched_at_gmt DESC);
CREATE INDEX IF NOT EXISTS idx_stock_cache_last_updated ON public.stock_cache(last_updated DESC);

-- Politicians table (for future features)
CREATE TABLE IF NOT EXISTS public.politicians (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    party TEXT,
    position TEXT,
    state TEXT,
    constituency TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for politicians
CREATE INDEX IF NOT EXISTS idx_politicians_country ON public.politicians(country);
CREATE INDEX IF NOT EXISTS idx_politicians_name ON public.politicians(name);

-- Stocks table (for future features)
CREATE TABLE IF NOT EXISTS public.stocks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticker TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    sector TEXT,
    exchange TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for stocks
CREATE INDEX IF NOT EXISTS idx_stocks_country ON public.stocks(country);
CREATE INDEX IF NOT EXISTS idx_stocks_ticker ON public.stocks(ticker);

-- Holdings table (for politician stock holdings)
CREATE TABLE IF NOT EXISTS public.holdings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    politician_id UUID REFERENCES public.politicians(id) ON DELETE CASCADE,
    stock_id UUID REFERENCES public.stocks(id) ON DELETE CASCADE,
    shares BIGINT,
    value_usd DECIMAL(15, 2),
    transaction_date DATE,
    transaction_type TEXT, -- 'buy', 'sell', 'disclosure'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for holdings
CREATE INDEX IF NOT EXISTS idx_holdings_politician ON public.holdings(politician_id);
CREATE INDEX IF NOT EXISTS idx_holdings_stock ON public.holdings(stock_id);
CREATE INDEX IF NOT EXISTS idx_holdings_date ON public.holdings(transaction_date);

-- Row Level Security Policies

-- Allow all operations on stock_cache for now (public read/write)
ALTER TABLE public.stock_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on stock_cache" ON public.stock_cache
    FOR ALL USING (true);

-- Allow all operations on politicians for now
ALTER TABLE public.politicians ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on politicians" ON public.politicians
    FOR ALL USING (true);

-- Allow all operations on stocks for now
ALTER TABLE public.stocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on stocks" ON public.stocks
    FOR ALL USING (true);

-- Allow all operations on holdings for now
ALTER TABLE public.holdings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on holdings" ON public.holdings
    FOR ALL USING (true);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_stock_cache_updated_at BEFORE UPDATE ON public.stock_cache FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_politicians_updated_at BEFORE UPDATE ON public.politicians FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_stocks_updated_at BEFORE UPDATE ON public.stocks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_holdings_updated_at BEFORE UPDATE ON public.holdings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
