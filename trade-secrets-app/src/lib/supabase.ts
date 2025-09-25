import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Create a mock client for development when env vars are missing
const createMockClient = () => ({
  from: () => ({
    select: () => ({ data: [], error: new Error('Supabase not configured') }),
    insert: () => ({ data: null, error: new Error('Supabase not configured') }),
    update: () => ({ data: null, error: new Error('Supabase not configured') }),
    delete: () => ({ data: null, error: new Error('Supabase not configured') }),
    upsert: () => ({ data: null, error: new Error('Supabase not configured') }),
    eq: () => ({ data: null, error: new Error('Supabase not configured') }),
    ilike: () => ({ data: [], error: new Error('Supabase not configured') }),
    or: () => ({ data: [], error: new Error('Supabase not configured') }),
    order: () => ({ data: [], error: new Error('Supabase not configured') }),
    limit: () => ({ data: [], error: new Error('Supabase not configured') })
  }),
  channel: () => ({
    on: () => ({ subscribe: () => ({}) }),
    subscribe: () => ({})
  })
})

const supabase = (!supabaseUrl || !supabaseKey)
  ? createMockClient()
  : createClient(supabaseUrl, supabaseKey)

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Supabase environment variables not configured. Using mock client for development.')
}

export { supabase }

// Types for our database schema
export interface Politician {
  id: string
  name: string
  country: string
  party?: string
  position?: string
  state?: string
  constituency?: string
  source_link?: string
  created_at: string
  updated_at: string
}

export interface Stock {
  id: string
  ticker: string
  name: string
  country: string
  sector?: string
  industry?: string
  exchange?: string
  created_at: string
  updated_at: string
}

export interface Holding {
  id: string
  politician_id: string
  stock_id: string
  year: number
  value: number
  quantity?: number
  transaction_type?: string
  source: string
  disclosed_date?: string
  created_at: string
  updated_at: string
  politician?: Politician
  stock?: Stock
}
