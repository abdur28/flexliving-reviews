import { NextRequest, NextResponse } from 'next/server';

// Types for Hostaway API
interface ReviewCategory {
  category: string;
  rating: number;
}

interface HostawayReview {
  id: number;
  type: string;
  status: string;
  rating: number | null;
  publicReview: string;
  reviewCategory: ReviewCategory[];
  submittedAt: string;
  guestName: string;
  listingName: string;
}

interface HostawayAPIResponse {
  status: string;
  result: HostawayReview[];
}

// Normalized review structure
export interface NormalizedReview {
  id: number;
  propertyName: string;
  guestName: string;
  reviewText: string;
  overallRating: number;
  ratings: {
    cleanliness?: number;
    communication?: number;
    checkIn?: number;
    accuracy?: number;
    location?: number;
    value?: number;
    respectHouseRules?: number;
  };
  date: string;
  channel: string;
  type: string;
  status: string;
  isApproved: boolean;
}

// Mock data for reviews (since sandbox has no data)
const MOCK_REVIEWS: HostawayReview[] = [
  {
    id: 7453,
    type: "guest-to-host",
    status: "published",
    rating: 5,
    publicReview: "Amazing stay! The property was spotless and exactly as described. Great location in Shoreditch, close to everything. Would definitely recommend!",
    reviewCategory: [
      { category: "cleanliness", rating: 10 },
      { category: "communication", rating: 10 },
      { category: "check_in", rating: 10 },
      { category: "accuracy", rating: 10 },
      { category: "location", rating: 10 },
      { category: "value", rating: 9 }
    ],
    submittedAt: "2024-11-01 14:30:00",
    guestName: "Sarah Johnson",
    listingName: "2B N1 A - 29 Shoreditch Heights"
  },
  {
    id: 7454,
    type: "guest-to-host",
    status: "published",
    rating: 4,
    publicReview: "Great apartment with modern amenities. The only issue was the noise from the street at night, but overall a pleasant stay.",
    reviewCategory: [
      { category: "cleanliness", rating: 9 },
      { category: "communication", rating: 10 },
      { category: "check_in", rating: 9 },
      { category: "accuracy", rating: 8 },
      { category: "location", rating: 9 },
      { category: "value", rating: 8 }
    ],
    submittedAt: "2024-10-28 09:15:00",
    guestName: "Michael Chen",
    listingName: "1B W2 B - 15 Paddington Gardens"
  },
  {
    id: 7455,
    type: "guest-to-host",
    status: "published",
    rating: 5,
    publicReview: "Exceptional property! The host was incredibly responsive and helpful. The apartment was beautifully decorated and had everything we needed. Highly recommend!",
    reviewCategory: [
      { category: "cleanliness", rating: 10 },
      { category: "communication", rating: 10 },
      { category: "check_in", rating: 10 },
      { category: "accuracy", rating: 10 },
      { category: "location", rating: 10 },
      { category: "value", rating: 10 }
    ],
    submittedAt: "2024-11-05 18:45:00",
    guestName: "Emma Thompson",
    listingName: "2B N1 A - 29 Shoreditch Heights"
  },
  {
    id: 7456,
    type: "guest-to-host",
    status: "published",
    rating: 3,
    publicReview: "The location was good, but the apartment needs some maintenance. The shower had low pressure and the WiFi was unstable. Host was responsive though.",
    reviewCategory: [
      { category: "cleanliness", rating: 7 },
      { category: "communication", rating: 9 },
      { category: "check_in", rating: 8 },
      { category: "accuracy", rating: 6 },
      { category: "location", rating: 9 },
      { category: "value", rating: 6 }
    ],
    submittedAt: "2024-10-15 11:20:00",
    guestName: "David Martinez",
    listingName: "Studio SW1 C - 8 Chelsea Court"
  },
  {
    id: 7457,
    type: "guest-to-host",
    status: "published",
    rating: 5,
    publicReview: "Perfect for a business trip! Central location, excellent workspace, and very quiet. The host thought of everything. Will book again!",
    reviewCategory: [
      { category: "cleanliness", rating: 10 },
      { category: "communication", rating: 10 },
      { category: "check_in", rating: 10 },
      { category: "accuracy", rating: 10 },
      { category: "location", rating: 10 },
      { category: "value", rating: 9 }
    ],
    submittedAt: "2024-11-08 16:00:00",
    guestName: "James Wilson",
    listingName: "1B W2 B - 15 Paddington Gardens"
  },
  {
    id: 7458,
    type: "guest-to-host",
    status: "published",
    rating: 4,
    publicReview: "Lovely apartment in a great area. Clean and well-maintained. Only minor issue was check-in timing, but otherwise excellent.",
    reviewCategory: [
      { category: "cleanliness", rating: 9 },
      { category: "communication", rating: 8 },
      { category: "check_in", rating: 7 },
      { category: "accuracy", rating: 9 },
      { category: "location", rating: 10 },
      { category: "value", rating: 9 }
    ],
    submittedAt: "2024-10-22 13:30:00",
    guestName: "Sophie Anderson",
    listingName: "2B N1 A - 29 Shoreditch Heights"
  },
  {
    id: 7459,
    type: "guest-to-host",
    status: "published",
    rating: 5,
    publicReview: "Outstanding! Every detail was perfect. The property manager was amazing and the apartment exceeded expectations. Best Airbnb experience!",
    reviewCategory: [
      { category: "cleanliness", rating: 10 },
      { category: "communication", rating: 10 },
      { category: "check_in", rating: 10 },
      { category: "accuracy", rating: 10 },
      { category: "location", rating: 10 },
      { category: "value", rating: 10 }
    ],
    submittedAt: "2024-11-09 20:15:00",
    guestName: "Oliver Brown",
    listingName: "Studio SW1 C - 8 Chelsea Court"
  },
  {
    id: 7460,
    type: "guest-to-host",
    status: "published",
    rating: 4,
    publicReview: "Good value for money. The apartment was clean and in a convenient location. Would have given 5 stars if the kitchen had more cookware.",
    reviewCategory: [
      { category: "cleanliness", rating: 9 },
      { category: "communication", rating: 9 },
      { category: "check_in", rating: 9 },
      { category: "accuracy", rating: 8 },
      { category: "location", rating: 9 },
      { category: "value", rating: 8 }
    ],
    submittedAt: "2024-10-18 10:45:00",
    guestName: "Isabella Garcia",
    listingName: "1B W2 B - 15 Paddington Gardens"
  }
];

// Function to calculate average rating from categories
function calculateAverageRating(categories: ReviewCategory[]): number {
  if (!categories || categories.length === 0) return 0;
  const sum = categories.reduce((acc, cat) => acc + cat.rating, 0);
  return Math.round((sum / categories.length) * 10) / 10;
}

// Function to normalize category names
function normalizeCategoryName(category: string): string {
  const mapping: { [key: string]: string } = {
    'cleanliness': 'cleanliness',
    'communication': 'communication',
    'check_in': 'checkIn',
    'accuracy': 'accuracy',
    'location': 'location',
    'value': 'value',
    'respect_house_rules': 'respectHouseRules'
  };
  return mapping[category] || category;
}

// Function to determine channel from review data
function determineChannel(review: HostawayReview): string {
  // In a real scenario, this would come from the API
  // For now, we'll mock different channels
  const channels = ['Airbnb', 'Booking.com', 'VRBO', 'Direct'];
  return channels[review.id % channels.length];
}

// Normalize reviews
function normalizeReviews(reviews: HostawayReview[]): NormalizedReview[] {
  return reviews.map(review => {
    const ratings: NormalizedReview['ratings'] = {};
    
    review.reviewCategory.forEach(cat => {
      const normalizedKey = normalizeCategoryName(cat.category);
      ratings[normalizedKey as keyof NormalizedReview['ratings']] = cat.rating;
    });

    // Calculate overall rating if not provided
    const overallRating = review.rating || calculateAverageRating(review.reviewCategory);

    return {
      id: review.id,
      propertyName: review.listingName,
      guestName: review.guestName,
      reviewText: review.publicReview,
      overallRating,
      ratings,
      date: review.submittedAt,
      channel: determineChannel(review),
      type: review.type,
      status: review.status,
      isApproved: false // Default to false, manager will approve
    };
  });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const useMock = searchParams.get('mock') !== 'false'; // Use mock by default

    let reviews: HostawayReview[] = [];

    if (useMock) {
      // Use mock data
      reviews = MOCK_REVIEWS;
    } else {
      // Try to fetch from real API
      const HOSTAWAY_API_URL = 'https://api.hostaway.com/v1/reviews';
      const API_KEY = 'f94377ebbbb479490bb3ec364649168dc443dda2e4830facaf5de2e74ccc9152';
      const ACCOUNT_ID = '61148';

      const response = await fetch(HOSTAWAY_API_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Hostaway API error: ${response.status}`);
      }

      const data: HostawayAPIResponse = await response.json();
      reviews = data.result || [];

      // If no reviews from API, fallback to mock
      if (reviews.length === 0) {
        reviews = MOCK_REVIEWS;
      }
    }

    const normalizedReviews = normalizeReviews(reviews);

    return NextResponse.json({
      success: true,
      data: normalizedReviews,
      count: normalizedReviews.length,
      source: useMock ? 'mock' : 'api'
    });

  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch reviews',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}