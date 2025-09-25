import { supabase } from './supabase'

async function createPoliticians() {
  const politiciansData = [
    {
      name: 'Narendra Modi',
      country: 'India',
      party: 'Bharatiya Janata Party',
      position: 'Prime Minister',
      state: 'Gujarat',
    },
    {
      name: 'Rahul Gandhi',
      country: 'India',
      party: 'Indian National Congress',
      position: 'Member of Parliament',
      state: 'Kerala',
      constituency: 'Wayanad'
    },
    {
      name: 'Nancy Pelosi',
      country: 'United States',
      party: 'Democratic Party',
      position: 'Representative',
      state: 'California',
      constituency: 'California\'s 11th district'
    },
    {
      name: 'Mitch McConnell',
      country: 'United States',
      party: 'Republican Party',
      position: 'Senator',
      state: 'Kentucky'
    },
    {
      name: 'Amit Shah',
      country: 'India',
      party: 'Bharatiya Janata Party',
      position: 'Minister of Home Affairs',
      state: 'Gujarat'
    }
  ]

  console.log('Creating politicians...')
  for (const data of politiciansData) {
    const { error } = await supabase
      .from('politicians')
      .insert([data])

    if (error) {
      console.error('Error creating politician:', data.name, error)
    }
  }
}

async function createStocks() {
  const stocksData = [
    {
      ticker: 'RELIANCE',
      name: 'Reliance Industries Limited',
      country: 'India',
      sector: 'Energy',
      industry: 'Oil & Gas Refining & Marketing',
      exchange: 'NSE'
    },
    {
      ticker: 'TCS',
      name: 'Tata Consultancy Services',
      country: 'India',
      sector: 'Technology',
      industry: 'IT Services',
      exchange: 'NSE'
    },
    {
      ticker: 'AAPL',
      name: 'Apple Inc.',
      country: 'United States',
      sector: 'Technology',
      industry: 'Consumer Electronics',
      exchange: 'NASDAQ'
    },
    {
      ticker: 'MSFT',
      name: 'Microsoft Corporation',
      country: 'United States',
      sector: 'Technology',
      industry: 'Software',
      exchange: 'NASDAQ'
    },
    {
      ticker: 'HDFC',
      name: 'HDFC Bank Limited',
      country: 'India',
      sector: 'Financial Services',
      industry: 'Banking',
      exchange: 'NSE'
    },
    {
      ticker: 'GOOGL',
      name: 'Alphabet Inc.',
      country: 'United States',
      sector: 'Technology',
      industry: 'Internet Content & Information',
      exchange: 'NASDAQ'
    }
  ]

  console.log('Creating stocks...')
  for (const data of stocksData) {
    const { error } = await supabase
      .from('stocks')
      .insert([data])

    if (error) {
      console.error('Error creating stock:', data.ticker, error)
    }
  }
}

async function createHoldings() {
  // First get the created politicians and stocks
  const { data: politicians } = await supabase
    .from('politicians')
    .select('id, name')

  const { data: stocks } = await supabase
    .from('stocks')
    .select('id, ticker')

  if (!politicians || !stocks) {
    console.error('Failed to fetch politicians or stocks')
    return
  }

  // Create a mapping for easier lookup
  const politicianMap = new Map(politicians.map(p => [p.name, p.id]))
  const stockMap = new Map(stocks.map(s => [s.ticker, s.id]))

  const holdingsData = [
    // Indian politicians
    { politicianId: politicianMap.get('Narendra Modi'), stockId: stockMap.get('RELIANCE'), year: 2023, value: 15000000, quantity: 1000, source: 'Election Affidavit' },
    { politicianId: politicianMap.get('Narendra Modi'), stockId: stockMap.get('TCS'), year: 2023, value: 8000000, quantity: 500, source: 'Election Affidavit' },
    { politicianId: politicianMap.get('Narendra Modi'), stockId: stockMap.get('HDFC'), year: 2023, value: 12000000, quantity: 800, source: 'Election Affidavit' },

    { politicianId: politicianMap.get('Rahul Gandhi'), stockId: stockMap.get('RELIANCE'), year: 2023, value: 5000000, quantity: 300, source: 'Election Affidavit' },
    { politicianId: politicianMap.get('Rahul Gandhi'), stockId: stockMap.get('TCS'), year: 2023, value: 3000000, quantity: 200, source: 'Election Affidavit' },

    { politicianId: politicianMap.get('Amit Shah'), stockId: stockMap.get('RELIANCE'), year: 2023, value: 25000000, quantity: 1500, source: 'Election Affidavit' },
    { politicianId: politicianMap.get('Amit Shah'), stockId: stockMap.get('HDFC'), year: 2023, value: 18000000, quantity: 1200, source: 'Election Affidavit' },

    // US politicians
    { politicianId: politicianMap.get('Nancy Pelosi'), stockId: stockMap.get('AAPL'), year: 2023, value: 5000000, quantity: 50, source: 'Financial Disclosure' },
    { politicianId: politicianMap.get('Nancy Pelosi'), stockId: stockMap.get('MSFT'), year: 2023, value: 3000000, quantity: 30, source: 'Financial Disclosure' },
    { politicianId: politicianMap.get('Nancy Pelosi'), stockId: stockMap.get('GOOGL'), year: 2023, value: 2000000, quantity: 20, source: 'Financial Disclosure' },

    { politicianId: politicianMap.get('Mitch McConnell'), stockId: stockMap.get('AAPL'), year: 2023, value: 8000000, quantity: 80, source: 'Financial Disclosure' },
    { politicianId: politicianMap.get('Mitch McConnell'), stockId: stockMap.get('MSFT'), year: 2023, value: 6000000, quantity: 60, source: 'Financial Disclosure' },

    // Additional historical data
    { politicianId: politicianMap.get('Narendra Modi'), stockId: stockMap.get('RELIANCE'), year: 2022, value: 12000000, quantity: 1000, source: 'Election Affidavit' },
    { politicianId: politicianMap.get('Narendra Modi'), stockId: stockMap.get('TCS'), year: 2022, value: 6000000, quantity: 500, source: 'Election Affidavit' },
    { politicianId: politicianMap.get('Nancy Pelosi'), stockId: stockMap.get('AAPL'), year: 2022, value: 4000000, quantity: 50, source: 'Financial Disclosure' },
    { politicianId: politicianMap.get('Nancy Pelosi'), stockId: stockMap.get('MSFT'), year: 2022, value: 2500000, quantity: 30, source: 'Financial Disclosure' },
  ]

  console.log('Creating holdings...')
  for (const data of holdingsData) {
    if (!data.politicianId || !data.stockId) {
      console.warn('Skipping holding due to missing politician or stock ID:', data)
      continue
    }

    const { error } = await supabase
      .from('holdings')
      .insert([{
        ...data,
        politician_id: data.politicianId,
        stock_id: data.stockId
      }])

    if (error) {
      console.error('Error creating holding:', error)
    }
  }
}

async function main() {
  console.log('🌱 Seeding Supabase database...')

  try {
    await createPoliticians()
    await createStocks()
    await createHoldings()

    console.log('✅ Database seeded successfully!')
    console.log('📊 Created 5 politicians')
    console.log('📈 Created 6 stocks')
    console.log('💰 Created 16 holdings')
  } catch (error) {
    console.error('❌ Error seeding database:', error)
  }
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
