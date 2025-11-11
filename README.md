# FlexLiving Reviews Dashboard

A modern, full-featured reviews management system for FlexLiving properties built with Next.js, TypeScript, and Tailwind CSS.

## 🎯 Overview

This application provides two main interfaces:
1. **Manager Dashboard** - Comprehensive review management and analytics
2. **Public Property Page** - Customer-facing property listing with approved reviews

## ✨ Features

### Manager Dashboard (`/dashboard`)
- 📊 **Property Performance Overview** - Real-time metrics and trends
- 🔍 **Advanced Filtering** - Filter by property, channel, rating, and date
- 🔎 **Full-Text Search** - Search across reviews, guests, and properties
- ✅ **Review Approval System** - One-click approval for public display
- 📈 **Insights & Trends** - Automated issue detection and channel analysis
- 📱 **Responsive Design** - Works seamlessly on all devices

### Public Property Page (`/property`)
- 🏠 **Property Showcase** - Beautiful, modern property listing layout
- ⭐ **Review Display** - Only shows manager-approved reviews
- 📊 **Rating Summary** - Overall and category-specific ratings
- 🎨 **Airbnb-Style UI** - Familiar, user-friendly interface
- 💳 **Booking Card** - Integrated booking interface (demo)

### API Endpoints
- `GET /api/reviews/hostaway` - Fetch and normalize reviews from Hostaway
- `GET /api/reviews/approvals` - Get approved review IDs
- `POST /api/reviews/approvals` - Toggle review approval
- `PUT /api/reviews/approvals` - Bulk update approvals

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation

1. **Clone the repository** (or create a new Next.js project)
```bash
npx create-next-app@latest flexliving-reviews
cd flexliving-reviews
```

2. **Install dependencies**
```bash
npm install
```

3. **Run the development server**
```bash
npm run dev
```

4. **Access the application**
- Manager Dashboard: http://localhost:3000/dashboard
- Property Page: http://localhost:3000/property
- API Test: http://localhost:3000/api/reviews/hostaway

## 📁 Project Structure

```
flexliving-reviews/
├── app/
│   ├── api/
│   │   └── reviews/
│   │       ├── hostaway/
│   │       │   └── route.ts          # Main API endpoint for reviews
│   │       └── approvals/
│   │           └── route.ts          # Review approval management
│   ├── dashboard/
│   │   └── page.tsx                  # Manager dashboard
│   ├── property/
│   │   └── page.tsx                  # Public property page
│   ├── globals.css                   # Global styles and Tailwind
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Home page (redirects to dashboard)
├── components/
│   └── ui/                           # shadcn/ui components
│       ├── card.tsx
│       ├── button.tsx
│       ├── badge.tsx
│       ├── checkbox.tsx
│       ├── input.tsx
│       ├── select.tsx
│       └── tabs.tsx
├── lib/
│   └── utils.ts                      # Utility functions
├── DOCUMENTATION.md                  # Detailed technical documentation
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
└── next.config.js
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Icons**: Lucide React
- **API**: Next.js API Routes

## 📖 Usage Guide

### Testing the API

**Fetch reviews (default uses mock data):**
```bash
curl http://localhost:3000/api/reviews/hostaway
```

**Try to fetch from real Hostaway API:**
```bash
curl "http://localhost:3000/api/reviews/hostaway?mock=false"
```

**Approve a review:**
```bash
curl -X POST http://localhost:3000/api/reviews/approvals \
  -H "Content-Type: application/json" \
  -d '{"reviewId": 7453, "approved": true}'
```

**Get all approved reviews:**
```bash
curl http://localhost:3000/api/reviews/approvals
```

### Using the Manager Dashboard

1. Navigate to `/dashboard`
2. View overall metrics at the top
3. Use filters to narrow down reviews:
   - Select a specific property
   - Filter by booking channel
   - Filter by star rating
   - Sort by date or rating
   - Search for specific content
4. Click "Approve" on reviews you want to display publicly
5. Switch to "Property Performance" tab to see aggregate data
6. Check "Insights & Trends" for automated issue detection

### Viewing the Public Page

1. Navigate to `/property`
2. Use the dropdown to switch between properties
3. View approved reviews in the Reviews tab
4. See the reviews display section below the main content

## 🔑 Key Features Explained

### Review Normalization
The API automatically normalizes reviews from Hostaway's format:
- Converts 10-point category ratings to a consistent format
- Calculates overall ratings from categories when needed
- Standardizes category names (camelCase)
- Adds metadata like channel and approval status

### Trend Detection
The dashboard automatically detects trends:
- **Trending Up**: Recent reviews averaging higher than older ones
- **Trending Down**: Recent reviews averaging lower than older ones
- **Stable**: Consistent ratings over time

### Recurring Issues Detection
Automatically scans lower-rated reviews (< 4 stars) for common keywords:
- Groups by issue type
- Identifies affected properties
- Provides actionable insights

## 🎨 Design Decisions

### Component Architecture
- **Server Components** for static content
- **Client Components** (`'use client'`) for interactive features
- **shadcn/ui** for consistent, accessible UI components

### State Management
- React hooks (`useState`, `useEffect`, `useMemo`) for local state
- In-memory storage for demo (would use database in production)
- Optimistic UI updates for better UX

### Styling Approach
- **Tailwind CSS** for utility-first styling
- **CSS Variables** for theme customization
- **Responsive Design** with mobile-first approach

## 🔄 API Integration

### Hostaway API
The `/api/reviews/hostaway` endpoint:
- Connects to Hostaway Reviews API
- Uses provided API key and account ID
- Falls back to mock data if API has no reviews
- Normalizes all responses to consistent format

### Mock Data
Includes 8 realistic reviews across 3 properties:
- Various ratings (3-5 stars)
- Different booking channels
- Recent date range
- Diverse feedback

## 📊 Data Flow

```
┌─────────────┐
│  Hostaway   │
│     API     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Normalize   │
│   Reviews   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Manager   │
│  Dashboard  │
└──────┬──────┘
       │
       ▼ (approval)
┌─────────────┐
│   Public    │
│ Property    │
│    Page     │
└─────────────┘
```

## 🚧 Future Enhancements

### Short-term
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] Manager authentication
- [ ] Email notifications for new reviews
- [ ] Export reviews to CSV/PDF

### Medium-term
- [ ] Google Reviews integration
- [ ] Review response system
- [ ] Analytics dashboard with charts
- [ ] Automated review requests

### Long-term
- [ ] AI-powered sentiment analysis
- [ ] Multi-language support
- [ ] Mobile app
- [ ] Review template responses

## 📝 Environment Variables

Create a `.env.local` file for production:

```env
# Hostaway API (if using real API)
HOSTAWAY_API_KEY=your_api_key_here
HOSTAWAY_ACCOUNT_ID=your_account_id_here

# Google Places API (for future Google Reviews integration)
GOOGLE_PLACES_API_KEY=your_google_api_key_here

# Database (when implemented)
DATABASE_URL=your_database_url_here
```

## 🧪 Testing

### Manual Testing Checklist

**Manager Dashboard:**
- [ ] All reviews load correctly
- [ ] Filters work (property, channel, rating, date)
- [ ] Search functionality works
- [ ] Approval toggles work
- [ ] Property performance tab displays correctly
- [ ] Insights tab shows recurring issues
- [ ] Responsive on mobile/tablet

**Public Property Page:**
- [ ] Property information displays
- [ ] Only approved reviews show
- [ ] Rating summary is accurate
- [ ] Property switcher works
- [ ] Responsive design works

**API Endpoints:**
- [ ] `/api/reviews/hostaway` returns normalized data
- [ ] `/api/reviews/approvals` GET returns approved IDs
- [ ] `/api/reviews/approvals` POST toggles approval
- [ ] Error handling works correctly

## 📚 Documentation

For detailed technical documentation, see [DOCUMENTATION.md](./DOCUMENTATION.md), which includes:
- Complete API specifications
- Design decision rationale
- Google Reviews integration research
- Architecture details
- Future enhancement roadmap

## 🤝 Contributing

This is a developer assessment project. For production use:
1. Add proper error handling and validation
2. Implement database persistence
3. Add authentication and authorization
4. Set up proper logging and monitoring
5. Add comprehensive tests

## 📄 License

This project was created as part of a developer assessment for FlexLiving.

## 👤 Author

Created as part of the FlexLiving Developer Assessment.

## 🙏 Acknowledgments

- Next.js team for the excellent framework
- shadcn for the beautiful UI components
- Radix UI for accessible primitives
- Tailwind CSS for the utility-first CSS framework