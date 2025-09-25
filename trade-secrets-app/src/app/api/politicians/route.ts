import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const country = searchParams.get('country')
    const limit = parseInt(searchParams.get('limit') || '50')

    let query = supabase
      .from('politicians')
      .select(`
        *,
        holdings (
          *,
          stock:stocks(*)
        )
      `)
      .order('name', { ascending: true })
      .limit(limit)

    if (search) {
      query = query.ilike('name', `%${search}%`)
    }

    if (country) {
      query = query.eq('country', country)
    }

    const { data: politicians, error } = await query

    // If table doesn't exist or other Supabase errors, return mock data
    if (error || !politicians) {
      console.warn('Supabase politicians query failed, using mock data:', error?.message)

      // Mock politician data
      const mockPoliticians = [
        {
          id: '1',
          name: 'Narendra Modi',
          country: 'India',
          party: 'Bharatiya Janata Party',
          position: 'Prime Minister',
          state: 'Gujarat',
          constituency: 'Varanasi',
          holdings: []
        },
        {
          id: '2',
          name: 'Rahul Gandhi',
          country: 'India',
          party: 'Indian National Congress',
          position: 'Member of Parliament',
          state: 'Kerala',
          constituency: 'Wayanad',
          holdings: []
        },
        {
          id: '3',
          name: 'Joe Biden',
          country: 'USA',
          party: 'Democratic Party',
          position: 'President',
          state: 'Delaware',
          constituency: 'N/A',
          holdings: []
        },
        {
          id: '4',
          name: 'Nancy Pelosi',
          country: 'USA',
          party: 'Democratic Party',
          position: 'Speaker Emerita',
          state: 'California',
          constituency: 'California 11th',
          holdings: []
        }
      ]

      let filteredPoliticians = mockPoliticians

      if (search) {
        filteredPoliticians = mockPoliticians.filter(p =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.party.toLowerCase().includes(search.toLowerCase()) ||
          p.country.toLowerCase().includes(search.toLowerCase())
        )
      }

      if (country) {
        filteredPoliticians = filteredPoliticians.filter(p => p.country === country)
      }

      return NextResponse.json(filteredPoliticians.slice(0, limit))
    }

    return NextResponse.json(politicians)
  } catch (error) {
    console.error('Error fetching politicians:', error)
    return NextResponse.json(
      { error: 'Failed to fetch politicians' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { data: politician, error } = await supabase
      .from('politicians')
      .insert([body])
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(politician, { status: 201 })
  } catch (error) {
    console.error('Error creating politician:', error)
    return NextResponse.json(
      { error: 'Failed to create politician' },
      { status: 500 }
    )
  }
}
