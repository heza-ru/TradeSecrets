# Trade Secrets

A comprehensive platform for tracking and visualizing politician investments in stocks across multiple countries. Built with Next.js, TypeScript, and modern web technologies.

## 🚀 Features

- **Politician Investment Tracking**: Detailed portfolio breakdowns for politicians from India and the US
- **Stock Analysis**: See which politicians are invested in specific stocks and track investment patterns
- **Global Coverage**: Starting with India and US data, expandable to other countries
- **Interactive Dashboard**: Analytics and insights about investment patterns and trends
- **Real-time Search**: Fast search and filtering across politicians and stocks
- **Modern UI**: Perplexity AI-inspired design with dark/light mode support

## 🏗️ Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS
- **UI Components**: Shadcn/UI, Lucide React icons
- **Charts**: Recharts for data visualization
- **Database**: Supabase (PostgreSQL) with real-time capabilities
- **Styling**: Custom CSS with gradients, animations, and glass morphism effects

## 📁 Project Structure

```
trade-secrets-app/
├── src/
│   ├── app/                 # Next.js app directory
│   │   ├── api/            # API routes
│   │   ├── dashboard/      # Dashboard page
│   │   ├── politicians/    # Politicians pages
│   │   ├── stocks/         # Stocks pages
│   │   ├── globals.css     # Global styles
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Home page
│   ├── components/         # React components
│   │   ├── ui/            # Shadcn UI components
│   │   ├── header.tsx     # Main navigation
│   │   ├── search-interface.tsx
│   │   ├── politician-profile.tsx
│   │   ├── stock-profile.tsx
│   │   ├── dashboard.tsx
│   │   └── theme-provider.tsx
│   └── lib/
│       ├── supabase.ts     # Supabase client
│       ├── seed.ts         # Database seeding (for local dev)
│       └── utils.ts        # Utility functions
├── supabase-schema.sql     # Database schema for Supabase
├── .env.local             # Environment variables (create this)
└── package.json
```

## 🗄️ Database Schema

The application uses Supabase with the following main tables:

- **politicians**: Politician information (name, country, party, position, etc.)
- **stocks**: Stock information (ticker, name, country, sector, exchange)
- **holdings**: Investment records linking politicians to stocks with values and years

### Table Structure (SQL)

```sql
-- Politicians table
CREATE TABLE politicians (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
CREATE TABLE stocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
CREATE TABLE holdings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  politician_id UUID REFERENCES politicians(id) ON DELETE CASCADE,
  stock_id UUID REFERENCES stocks(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  value DECIMAL NOT NULL,
  quantity INTEGER,
  transaction_type TEXT,
  source TEXT NOT NULL,
  disclosed_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(politician_id, stock_id, year)
);
```

## 🚀 Getting Started

1. **Clone and Install**:
   ```bash
   cd trade-secrets-app
   npm install
   ```

2. **Supabase Setup**:
   - Run the SQL schema file in your Supabase dashboard: Copy the contents of `supabase-schema.sql` and run it in the SQL Editor
   - Set up Row Level Security (RLS) policies as needed
   - Get your project URL and API keys from Supabase Dashboard > Settings > API

3. **Environment Variables**:
   Create a `.env.local` file with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_BASE_URL="http://localhost:3000"
   ```

   You can find these values in your Supabase dashboard under Settings > API.

4. **Seed Database (Optional)**:
   ```bash
   npm run db:seed
   ```
   This will populate your database with sample politicians, stocks, and holdings data.

5. **Run Development Server**:
   ```bash
   npm run dev
   ```

6. **Open Browser**:
   Navigate to `http://localhost:3000`

## 🔌 API Routes

- `GET /api/politicians` - List politicians with search and filtering
- `GET /api/politicians/[id]` - Get politician details and portfolio
- `GET /api/stocks` - List stocks with search and filtering
- `GET /api/stocks/[id]` - Get stock details and investors
- `GET /api/holdings` - Get investment records
- `GET /api/dashboard` - Get dashboard analytics data

## 🗄️ Real Data Integration

Trade Secrets now integrates with multiple real-time data sources for authentic politician trading information:

### 📡 **Available Data Sources**

#### **Primary Politician Trading Data**
- **PoliAPI**: 36,000+ real-time trades, comprehensive politician profiles
- **Volkdata**: 6,100+ transactions from 100+ politicians, free tier available
- **Capitol Trades**: 20+ years of historical data with advanced filtering
- **Smart Insider**: Free database of US politician stock trades

#### **Stock Market Data**
- **Yahoo Finance**: Real-time quotes, no API key required
- **Alpha Vantage**: Comprehensive market data, technical indicators
- **IEX Cloud**: Financial data platform with free tier (50K requests/month)

### 🔧 **Data Integration Setup**

#### **Step 1: Get API Keys**

1. **PoliAPI** (Recommended)
   - Visit: https://www.poliapi.com
   - Sign up for an account
   - Get your API key from the dashboard

2. **Volkdata** (Recommended)
   - Visit: https://www.volkdata.com
   - Choose Premium+ plan for API access
   - Free tier available for basic access

3. **Capitol Trades** (Free Tier)
   - Visit: https://www.capitoltrades.com
   - Free tier provides 1000 requests/hour

4. **Smart Insider** (Completely Free)
   - Visit: https://www.smartinsider.com/politicians
   - No API key required

#### **Step 2: Configure Environment Variables**

Create a `.env.local` file in your project root with the following content:

```bash
# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Real Data API Keys (Optional - add as needed)
# Get these from the respective services:

# PoliAPI - Real-time politician trading data (36,000+ trades)
POLIAPI_KEY=your-poliapi-key

# Volkdata - 6,100+ transactions from 100+ politicians (free tier available)
VOLKDATA_KEY=your-volkdata-key

# Capitol Trades - 20+ years historical data (free tier)
CAPITOL_TRADES_KEY=your-capitol-trades-key

# Smart Insider - Free US politician stock trades database (no key required)
# SMART_INSIDER_KEY=your-smart-insider-key

# Stock Market Data APIs (Optional)
ALPHA_VANTAGE_KEY=your-alpha-vantage-key
IEX_CLOUD_KEY=your-iex-cloud-key
# YAHOO_FINANCE_KEY=your-yahoo-finance-key

# Data Sync Security (Optional - for production)
# DATA_SYNC_API_KEY=your-secret-sync-key
```

**How to get your Supabase credentials:**
1. Go to [supabase.com](https://supabase.com) and create a new project
2. In your Supabase dashboard, go to Settings → API
3. Copy your Project URL and anon/public key
4. Replace the placeholder values above with your actual credentials

#### **Step 3: Run Initial Data Sync**

```bash
# One-time data synchronization
npm run sync:data

# Or sync via API endpoint (for automated systems)
curl -X POST http://localhost:3000/api/sync-data \
  -H "Authorization: Bearer your-api-key"
```

#### **Step 4: Set Up Automated Sync**

**Option A: Cron Job (Linux/Mac)**
```bash
# Add to crontab (runs every hour)
0 * * * * cd /path/to/trade-secrets-app && npm run sync:scheduled
```

**Option B: GitHub Actions (Recommended)**
```yaml
name: Data Sync
on:
  schedule:
    - cron: '0 * * * *'  # Every hour
  workflow_dispatch:      # Manual trigger

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run sync:data
        env:
          POLIAPI_KEY: ${{ secrets.POLIAPI_KEY }}
          VOLKDATA_KEY: ${{ secrets.VOLKDATA_KEY }}
```

### 🔄 **Automated Sync Features**

- **Multi-source aggregation**: Combines data from all available sources
- **Deduplication**: Automatically removes duplicate entries
- **Incremental updates**: Only fetches new/changed data
- **Error handling**: Continues syncing even if one source fails
- **Logging**: Comprehensive sync logs for monitoring

### 📊 **Data Quality & Coverage**

#### **Real-time Updates**
- Live trading data as it happens
- Automatic refresh every hour
- Instant updates across all connected clients

#### **Comprehensive Coverage**
- All US Congress members and senators
- State-level politicians (where available)
- Historical data going back 20+ years
- Real-time stock prices and information

#### **Data Validation**
- Cross-referencing multiple sources
- Automated conflict resolution
- Data cleaning and normalization
- Source attribution for transparency

## 🎨 Design System

The application uses a Perplexity AI-inspired design system with:

- **Color Palette**: Navy, gray, and teal/blue accents
- **Typography**: Geist Sans font family
- **Components**: Card-based layouts with subtle shadows and hover effects
- **Dark Mode**: Complete dark/light theme support
- **Animations**: Smooth transitions and micro-interactions

## 📊 Key Features

### Search & Discovery
- Unified search interface for politicians and stocks
- Advanced filtering by country, sector, and other attributes
- Auto-suggest functionality for better UX

### Politician Profiles
- Complete portfolio breakdown with historical data
- Investment trends and sector analysis
- Source links to original disclosure documents

### Stock Analysis
- See all politicians invested in a specific stock
- Investment concentration and patterns
- Cross-country comparison

### Dashboard Analytics
- Top politicians by portfolio value
- Most popular stocks among politicians
- Sector-wise investment breakdown
- Country-wise investment analysis

## 🔮 Future Enhancements

- **Real-time Stock Prices**: Integration with financial APIs
- **Advanced Analytics**: ML-powered investment insights
- **Extended Coverage**: Support for EU, UK, and other countries
- **Data Export**: CSV/PDF export functionality
- **Notifications**: Alerts for new disclosures and major changes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Inspired by the need for transparency in political investments
- Built with modern web technologies and best practices
- Designed for scalability and maintainability