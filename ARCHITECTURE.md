# FlexLiving Reviews Dashboard - Architecture & Features

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │  Manager         │              │  Public          │        │
│  │  Dashboard       │              │  Property Page   │        │
│  │  /dashboard      │              │  /property       │        │
│  │                  │              │                  │        │
│  │  • Filters       │              │  • Property Info │        │
│  │  • Sorting       │              │  • Reviews Tab   │        │
│  │  • Search        │              │  • Booking Card  │        │
│  │  • Approval      │              │  • Highlights    │        │
│  │  • Analytics     │              │                  │        │
│  └────────┬─────────┘              └────────┬─────────┘        │
│           │                                  │                   │
└───────────┼──────────────────────────────────┼──────────────────┘
            │                                  │
            │        ┌────────────────┐        │
            └───────▶│   Next.js API  │◀───────┘
                     │   Routes       │
                     └────────┬───────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐
│ /api/reviews/   │  │ /api/reviews/   │  │  Hostaway    │
│ hostaway        │  │ approvals       │  │  API         │
│                 │  │                 │  │  (External)  │
│ • Fetch         │  │ • GET approved  │  │              │
│ • Normalize     │  │ • POST toggle   │  │  Account:    │
│ • Mock data     │  │ • PUT bulk      │  │  61148       │
└─────────────────┘  └─────────────────┘  └──────────────┘
         │                    │
         ▼                    ▼
┌─────────────────────────────────────┐
│     In-Memory Storage (Demo)        │
│                                     │
│  • Reviews Cache                    │
│  • Approved Reviews Set             │
│                                     │
│  (Would be Database in Production)  │
└─────────────────────────────────────┘
```

## Data Flow

### Review Fetching Flow
```
1. User opens dashboard
   ↓
2. Frontend calls /api/reviews/hostaway
   ↓
3. API checks for mock or real data flag
   ↓
4. Fetches from Hostaway API (or uses mock data)
   ↓
5. Normalizes review structure
   ↓
6. Returns structured JSON to frontend
   ↓
7. Dashboard displays reviews with filters
```

### Review Approval Flow
```
1. Manager clicks "Approve" button
   ↓
2. Frontend immediately updates UI (optimistic)
   ↓
3. POST request to /api/reviews/approvals
   ↓
4. API updates approved reviews set
   ↓
5. Response confirms success
   ↓
6. Public page now shows the review
```

## Component Hierarchy

### Manager Dashboard
```
Dashboard Page
├── Header (Title, Description)
├── Key Metrics Cards
│   ├── Total Reviews
│   ├── Average Rating
│   ├── Approved Count
│   └── Properties Count
├── Tabs Container
│   ├── All Reviews Tab
│   │   ├── Filters Card
│   │   │   ├── Search Input
│   │   │   ├── Property Select
│   │   │   ├── Channel Select
│   │   │   ├── Rating Select
│   │   │   └── Sort Select
│   │   └── Review Cards List
│   │       └── Review Card
│   │           ├── Property Name
│   │           ├── Guest Info
│   │           ├── Rating Stars
│   │           ├── Review Text
│   │           ├── Category Ratings
│   │           └── Approve Button
│   ├── Property Performance Tab
│   │   └── Property Stats Cards
│   │       ├── Property Name
│   │       ├── Average Rating
│   │       ├── Trend Indicator
│   │       └── Category Breakdown
│   └── Insights Tab
│       ├── Recurring Issues Card
│       │   └── Issue Items
│       └── Channel Performance Card
│           └── Channel Stats
```

### Public Property Page
```
Property Page
├── Header (FlexLiving Logo, Navigation)
├── Property Selector (Demo)
├── Hero Image Gallery
├── Content Grid
│   ├── Main Content (2/3)
│   │   ├── Title & Location
│   │   ├── Rating Summary
│   │   └── Tabs
│   │       ├── Overview Tab
│   │       │   ├── About Section
│   │       │   └── Space Details
│   │       ├── Amenities Tab
│   │       │   └── Amenities Grid
│   │       └── Reviews Tab
│   │           ├── Rating Summary
│   │           │   ├── Overall Score
│   │           │   └── Category Bars
│   │           └── Review List
│   │               └── Review Item
│   └── Booking Card (1/3)
│       ├── Price Display
│       ├── Date Inputs
│       ├── Reserve Button
│       └── Price Breakdown
├── Guest Reviews Highlight
│   └── Review Cards Grid
└── Footer
```

## Features Breakdown

### 1. Review Management
- **Fetch & Display**: Load reviews from API
- **Normalization**: Convert Hostaway format to consistent structure
- **Approval System**: Toggle reviews for public display
- **Status Tracking**: Visual indicators for approved reviews

### 2. Filtering & Search
- **Property Filter**: View reviews for specific property
- **Channel Filter**: Filter by booking platform
- **Rating Filter**: Show only specific star ratings
- **Date Sort**: Order by newest or oldest
- **Rating Sort**: Order by highest or lowest
- **Full-text Search**: Search across all review content

### 3. Analytics & Insights
- **Aggregate Metrics**: Total reviews, average ratings
- **Property Performance**: Per-property statistics
- **Trend Detection**: Identify improving/declining properties
- **Recurring Issues**: Automatic keyword analysis
- **Channel Analysis**: Compare performance across platforms

### 4. User Interface
- **Responsive Design**: Mobile, tablet, desktop support
- **Modern Components**: shadcn/ui for consistency
- **Visual Feedback**: Loading states, success indicators
- **Accessibility**: ARIA labels, keyboard navigation
- **Color Coding**: Green for approved, red for issues

### 5. API Design
- **RESTful Structure**: Clean, predictable endpoints
- **Error Handling**: Graceful fallbacks
- **Type Safety**: TypeScript throughout
- **Documentation**: Clear response formats

## Technology Stack

### Frontend
```
React 18
  └── Next.js 14 (App Router)
      ├── TypeScript 5
      ├── Tailwind CSS 3
      └── shadcn/ui
          └── Radix UI
```

### Backend
```
Next.js API Routes
  ├── TypeScript
  └── In-Memory Storage
      └── (Would be Database)
```

### UI Library
```
shadcn/ui Components
  ├── Card
  ├── Button
  ├── Badge
  ├── Checkbox
  ├── Input
  ├── Select
  └── Tabs
```

### Icons
```
Lucide React
  ├── Star (Ratings)
  ├── TrendingUp/Down (Trends)
  ├── AlertCircle (Issues)
  ├── CheckCircle (Approved)
  ├── Filter (Filtering)
  └── MapPin (Location)
```

## Key Algorithms

### 1. Review Normalization
```typescript
Input: Hostaway Review Object
  ↓
Extract category ratings (10-point scale)
  ↓
Calculate overall rating (average)
  ↓
Normalize category names (camelCase)
  ↓
Add metadata (channel, isApproved)
  ↓
Output: Normalized Review Object
```

### 2. Trend Detection
```typescript
For each property:
  ↓
Get reviews sorted by date
  ↓
Calculate average of 2 most recent reviews
  ↓
Calculate average of older reviews
  ↓
Compare:
  If recent > older + 0.3: Trending Up
  If recent < older - 0.3: Trending Down
  Else: Stable
```

### 3. Issue Detection
```typescript
Define keywords: ['noise', 'wifi', 'shower', ...]
  ↓
For each keyword:
  ↓
  Filter reviews with rating < 4
  ↓
  Search review text for keyword
  ↓
  Count matches
  ↓
  Group by affected properties
  ↓
Sort issues by frequency
```

## Performance Optimizations

1. **useMemo Hooks**
   - Property statistics calculation
   - Filtered/sorted reviews
   - Unique property/channel lists

2. **Efficient Data Structures**
   - Set for approved reviews (O(1) lookup)
   - Map for property statistics
   - Indexed arrays for sorting

3. **Conditional Rendering**
   - Only render visible components
   - Lazy loading for tabs
   - Efficient list rendering

4. **Optimistic UI Updates**
   - Immediate visual feedback
   - Background API sync
   - Error rollback capability

## Security Considerations

### Current (Demo)
- No authentication required
- In-memory storage
- Public API endpoints
- No data validation

### Production Requirements
- Manager authentication
- Database with encryption
- API rate limiting
- Input sanitization
- CSRF protection
- SQL injection prevention
- XSS protection

## Scalability Path

### Phase 1: MVP (Current)
- In-memory storage
- Single server
- Mock data fallback

### Phase 2: Production
- PostgreSQL database
- Redis caching
- Load balancer
- CDN for static assets

### Phase 3: Scale
- Microservices architecture
- Message queue (RabbitMQ)
- Elasticsearch for search
- Real-time updates (WebSockets)

### Phase 4: Enterprise
- Multi-region deployment
- Data analytics pipeline
- ML-powered insights
- Mobile applications

## API Response Examples

### GET /api/reviews/hostaway
```json
{
  "success": true,
  "data": [
    {
      "id": 7453,
      "propertyName": "2B N1 A - 29 Shoreditch Heights",
      "guestName": "Sarah Johnson",
      "reviewText": "Amazing stay! The property was spotless...",
      "overallRating": 5,
      "ratings": {
        "cleanliness": 10,
        "communication": 10,
        "checkIn": 10,
        "accuracy": 10,
        "location": 10,
        "value": 9
      },
      "date": "2024-11-01 14:30:00",
      "channel": "Airbnb",
      "type": "guest-to-host",
      "status": "published",
      "isApproved": false
    }
  ],
  "count": 8,
  "source": "mock"
}
```

### POST /api/reviews/approvals
```json
{
  "success": true,
  "reviewId": 7453,
  "approved": true,
  "totalApproved": 5
}
```

## Error Handling Strategy

```
Try API Call
  ↓
Success? → Return data
  ↓
Failure?
  ↓
Log error → Fallback to mock data → Return with warning
  ↓
Display to user with retry option
```

## Future Integration: Google Reviews

### Planned Architecture
```
┌──────────────┐
│   Google     │
│  Places API  │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ /api/reviews/    │
│    google        │
│                  │
│ • Fetch reviews  │
│ • Normalize      │
│ • Cache          │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Merged Review   │
│     Display      │
│                  │
│ Hostaway + Google│
└──────────────────┘
```

This architecture provides a solid foundation for a production-ready review management system with clear separation of concerns, efficient data flow, and room for future enhancements.