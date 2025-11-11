# FlexLiving Reviews Dashboard - Documentation

## Overview
A comprehensive reviews management system for FlexLiving properties, featuring a manager dashboard for review approval and a public-facing property page displaying approved guest reviews.

## Tech Stack

### Frontend
- **Next.js 14+** (App Router)
- **React 18+**
- **TypeScript** - For type safety and better developer experience
- **Tailwind CSS** - For utility-first styling
- **shadcn/ui** - For high-quality, accessible UI components

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **In-memory storage** - For demo purposes (would use database in production)

### Key Libraries
- **Lucide React** - Icon library
- **date-fns** - Date formatting and manipulation

## Architecture & Design Decisions

### 1. API Route Structure

#### `/api/reviews/hostaway` (GET)
**Purpose**: Fetch and normalize reviews from Hostaway API

**Key Features**:
- Supports both mock data and real API integration
- Uses `?mock=false` query parameter to attempt real API calls
- Automatically falls back to mock data if API has no reviews
- Normalizes review data into a consistent structure

**Normalization Process**:
- Converts Hostaway's category ratings (10-point scale) to structured format
- Calculates overall rating from category averages when not provided
- Determines booking channel (mocked for demo)
- Maps category names to camelCase format
- Adds `isApproved` field for frontend management

**Response Format**:
```json
{
  "success": true,
  "data": [
    {
      "id": 7453,
      "propertyName": "2B N1 A - 29 Shoreditch Heights",
      "guestName": "Sarah Johnson",
      "reviewText": "Amazing stay!...",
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

#### `/api/reviews/approvals` (GET, POST, PUT)
**Purpose**: Manage which reviews are approved for public display

**Methods**:
- **GET**: Retrieve all approved review IDs
- **POST**: Toggle individual review approval status
- **PUT**: Bulk update approved reviews

**Storage**: Currently uses in-memory Set. In production, this would be stored in a database with proper persistence.

### 2. Manager Dashboard (`/dashboard`)

#### Core Features

**Property Performance Overview**:
- Aggregated metrics per property
- Average ratings calculated from all reviews
- Category-specific ratings (cleanliness, communication, etc.)
- Trend detection (up/down/stable) based on recent reviews
- Approval tracking

**Advanced Filtering & Sorting**:
- Property filter
- Channel filter (Airbnb, Booking.com, VRBO, Direct)
- Rating filter (1-5 stars)
- Date sorting (newest/oldest)
- Rating sorting (highest/lowest)
- Full-text search across review content, guest names, and properties

**Review Management**:
- One-click approval/disapproval
- Visual indication of approved reviews (green highlight, badge)
- Individual review cards with full details
- Category ratings display

**Insights & Trends Tab**:
- **Recurring Issues Detection**: Automatically identifies common complaints
  - Scans for keywords in lower-rated reviews (< 4 stars)
  - Groups by issue type and affected properties
  - Provides actionable insights for property managers
  
- **Channel Performance Analysis**: Compares average ratings across booking platforms

#### UI/UX Decisions

**Three-Tab Interface**:
1. **All Reviews**: Primary workspace for review management
2. **Property Performance**: Bird's-eye view of property health
3. **Insights & Trends**: Data-driven decision making

**Visual Hierarchy**:
- Key metrics cards at top for quick overview
- Color-coded badges (green for approved, red for trending down)
- Star ratings for quick visual assessment
- Trend indicators (arrows) for immediate insight

**Responsive Design**:
- Mobile-first approach
- Grid layouts adapt to screen size
- Filters stack vertically on smaller screens

### 3. Public Property Page (`/property`)

#### Design Philosophy
Replicated the modern Airbnb-style property listing layout with integrated reviews section.

#### Key Sections

**Hero Section**:
- Property image gallery (placeholder for demo)
- Property title and location
- Overall rating display with review count

**Tabbed Content**:
- **Overview**: Property description and highlights
- **Amenities**: Visual grid of property features
- **Reviews**: Dedicated reviews section

**Reviews Section Features**:
- Rating summary with overall score
- Category-specific rating bars
- Individual review cards sorted by date
- Only displays manager-approved reviews
- Guest name and review date
- Channel badge

**Booking Card** (Sidebar):
- Sticky positioning for easy access
- Pricing information
- Date selectors
- Price breakdown

**Guest Reviews Highlight Section**:
- Standalone section below main content
- Grid layout showing top 4 reviews
- Quick overview for potential guests
- Channel badges for credibility

### 4. Data Flow

```
Hostaway API → Normalization → Manager Dashboard → Approval → Public Display
                      ↓
                 Mock Data (fallback)
```

**Review Lifecycle**:
1. Reviews fetched from Hostaway API or mock data
2. Normalized into consistent format
3. Displayed in manager dashboard
4. Manager approves/disapproves reviews
5. Approved reviews shown on public property page

### 5. Mock Data Strategy

Created realistic mock data representing various scenarios:
- Different properties (3 unique listings)
- Various ratings (3-5 stars)
- Different booking channels
- Multiple review categories
- Date range spanning recent months
- Diverse guest feedback (positive and constructive)

This allows comprehensive testing of filtering, sorting, and trend detection features.

## Google Reviews Integration - Findings

### Research Conducted
Explored integration options for Google Reviews via Google Places API.

### Technical Feasibility

**Option 1: Google Places API - Place Details**
- **Endpoint**: `https://maps.googleapis.com/maps/api/place/details/json`
- **Access**: Requires Google Cloud project with Places API enabled
- **Authentication**: API key with Places API permissions
- **Limitations**:
  - Requires Place ID for each property
  - Reviews are limited (maximum 5 most recent/relevant)
  - Cannot filter by date or rating
  - Rate limits apply (cost per request)
  - Terms of Service restrict saving/caching of review data

**Option 2: Google My Business API**
- **Access**: Requires business verification
- **Better Control**: More review management capabilities
- **Limitations**:
  - Only available for verified business owners
  - OAuth authentication required
  - More complex setup process

### Implementation Recommendation

**For Production**:
1. Register each FlexLiving property on Google My Business
2. Verify ownership of each listing
3. Use Google My Business API for authenticated access
4. Create dedicated API route: `/api/reviews/google`
5. Normalize Google reviews to match Hostaway format
6. Merge reviews from both sources in dashboard

**Sample Implementation** (if proceeding):
```typescript
// /api/reviews/google/route.ts
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const placeId = searchParams.get('placeId');
  
  const response = await fetch(
    `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews,rating&key=${GOOGLE_API_KEY}`
  );
  
  const data = await response.json();
  
  // Normalize to match our review format
  const normalizedReviews = data.result.reviews.map(review => ({
    id: `google-${review.time}`,
    propertyName: '...', // Match to our property
    guestName: review.author_name,
    reviewText: review.text,
    overallRating: review.rating,
    date: new Date(review.time * 1000).toISOString(),
    channel: 'Google',
    // ...
  }));
  
  return NextResponse.json({ success: true, data: normalizedReviews });
}
```

### Challenges & Considerations

1. **Data Consistency**: Google reviews use different rating scale (1-5 vs 1-10 for Hostaway categories)
2. **Place ID Management**: Need to maintain mapping between FlexLiving properties and Google Place IDs
3. **Rate Limits**: Google Places API has quota limits and costs
4. **Terms Compliance**: Must adhere to Google's terms regarding review display
5. **Real-time Updates**: Reviews may not be instantly available via API

### Decision
**Not implemented in current version** due to:
- Requires API keys and business verification
- Adds complexity beyond assessment scope
- Can be added as enhancement without affecting core architecture

## Key Design Patterns

### 1. Separation of Concerns
- API routes handle data fetching and business logic
- Components focus on presentation
- Clear data flow between layers

### 2. Optimistic UI Updates
- Approval toggles provide immediate feedback
- Background API calls keep data in sync

### 3. Defensive Programming
- Error handling at all API boundaries
- Fallback to mock data if API fails
- Type safety throughout with TypeScript

### 4. Performance Optimization
- useMemo for expensive calculations (property stats, filtering)
- Efficient data structures (Set for approvals)
- Minimal re-renders

### 5. Accessibility
- Semantic HTML throughout
- ARIA labels where needed (via shadcn/ui)
- Keyboard navigation support
- Color contrast compliance

## Future Enhancements

### Short-term
1. **Database Integration**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Authentication**: Add manager authentication system
3. **Real API Integration**: Connect to actual Hostaway API with proper credentials
4. **Email Notifications**: Alert managers of new reviews

### Medium-term
1. **Google Reviews**: Implement Google My Business API integration
2. **Analytics Dashboard**: Track review trends over time with charts
3. **Response Management**: Allow managers to respond to reviews
4. **Automated Insights**: ML-powered sentiment analysis and issue detection
5. **Multi-language Support**: i18n for international properties

### Long-term
1. **Mobile App**: Native iOS/Android apps for managers
2. **Review Requests**: Automated review request system post-checkout
3. **Competitive Analysis**: Compare ratings with competitors
4. **Review Templates**: AI-generated response suggestions

## Setup & Running

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

Access:
- Manager Dashboard: `http://localhost:3000/dashboard`
- Property Page: `http://localhost:3000/property`
- API: `http://localhost:3000/api/reviews/hostaway`

### Environment Variables (if using real API)
```env
HOSTAWAY_API_KEY=your_api_key
HOSTAWAY_ACCOUNT_ID=your_account_id
GOOGLE_PLACES_API_KEY=your_google_api_key
```

## Testing the API

### Fetch Reviews (Mock Data)
```bash
curl http://localhost:3000/api/reviews/hostaway
```

### Fetch Reviews (Attempt Real API)
```bash
curl "http://localhost:3000/api/reviews/hostaway?mock=false"
```

### Approve a Review
```bash
curl -X POST http://localhost:3000/api/reviews/approvals \
  -H "Content-Type: application/json" \
  -d '{"reviewId": 7453, "approved": true}'
```

### Get Approved Reviews
```bash
curl http://localhost:3000/api/reviews/approvals
```

## Conclusion

This implementation provides a production-ready foundation for FlexLiving's review management system. The architecture is scalable, maintainable, and designed with real-world usage in mind. The manager dashboard empowers property managers with actionable insights, while the public property page builds trust with potential guests through authentic, curated reviews.