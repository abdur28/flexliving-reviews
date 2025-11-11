'use client';

import { useState, useEffect } from 'react';
import { Star, MapPin, Wifi, Tv, Coffee, Utensils, Users, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Review {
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
  };
  date: string;
  channel: string;
}

export default function PropertyPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [approvedReviews, setApprovedReviews] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState('2B N1 A - 29 Shoreditch Heights');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reviewsRes, approvalsRes] = await Promise.all([
        fetch('/api/reviews/hostaway'),
        fetch('/api/reviews/approvals')
      ]);

      const reviewsData = await reviewsRes.json();
      const approvalsData = await approvalsRes.json();

      if (reviewsData.success) {
        setReviews(reviewsData.data);
      }
      if (approvalsData.success) {
        setApprovedReviews(new Set(approvalsData.approvedReviews));
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const displayedReviews = reviews.filter(
    r => r.propertyName === selectedProperty && approvedReviews.has(r.id)
  );

  const averageRating = displayedReviews.length > 0
    ? displayedReviews.reduce((sum, r) => sum + r.overallRating, 0) / displayedReviews.length
    : 0;

  const categoryAverages = displayedReviews.length > 0
    ? {
        cleanliness: displayedReviews.reduce((sum, r) => sum + (r.ratings.cleanliness || 0), 0) / displayedReviews.length,
        communication: displayedReviews.reduce((sum, r) => sum + (r.ratings.communication || 0), 0) / displayedReviews.length,
        checkIn: displayedReviews.reduce((sum, r) => sum + (r.ratings.checkIn || 0), 0) / displayedReviews.length,
        accuracy: displayedReviews.reduce((sum, r) => sum + (r.ratings.accuracy || 0), 0) / displayedReviews.length,
        location: displayedReviews.reduce((sum, r) => sum + (r.ratings.location || 0), 0) / displayedReviews.length,
        value: displayedReviews.reduce((sum, r) => sum + (r.ratings.value || 0), 0) / displayedReviews.length,
      }
    : null;

  const renderStars = (rating: number, size: string = 'w-4 h-4') => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= Math.round(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">FlexLiving</div>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#" className="hover:text-blue-600">Properties</a>
            <a href="#" className="hover:text-blue-600">About</a>
            <a href="#" className="hover:text-blue-600">Contact</a>
          </nav>
        </div>
      </header>

      {/* Property Selection (for demo purposes) */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <select
          value={selectedProperty}
          onChange={(e) => setSelectedProperty(e.target.value)}
          className="px-4 py-2 border rounded-lg text-sm"
        >
          {Array.from(new Set(reviews.map(r => r.propertyName))).map(property => (
            <option key={property} value={property}>{property}</option>
          ))}
        </select>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Hero Image Gallery */}
        <div className="grid grid-cols-4 gap-2 h-96">
          <div className="col-span-2 row-span-2 bg-linear-to-br from-blue-100 to-blue-200 rounded-l-lg flex items-center justify-center">
            <span className="text-gray-500">Property Image</span>
          </div>
          <div className="bg-linear-to-br from-blue-50 to-blue-100 flex items-center justify-center">
            <span className="text-gray-400 text-sm">Image</span>
          </div>
          <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-tr-lg flex items-center justify-center">
            <span className="text-gray-400 text-sm">Image</span>
          </div>
          <div className="bg-linear-to-br from-blue-50 to-blue-100 flex items-center justify-center">
            <span className="text-gray-400 text-sm">Image</span>
          </div>
          <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-br-lg flex items-center justify-center">
            <span className="text-gray-400 text-sm">Image</span>
          </div>
        </div>

        {/* Property Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Rating */}
            <div>
              <h1 className="text-3xl font-bold mb-2">{selectedProperty}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Shoreditch, London</span>
                </div>
                {displayedReviews.length > 0 && (
                  <div className="flex items-center gap-2">
                    {renderStars(averageRating)}
                    <span className="font-semibold">{averageRating.toFixed(1)}</span>
                    <span>({displayedReviews.length} reviews)</span>
                  </div>
                )}
              </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="amenities">Amenities</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 mt-6">
                <div>
                  <h3 className="text-xl font-semibold mb-3">About this space</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Welcome to this stunning 2-bedroom apartment in the heart of Shoreditch. This modern property features
                    contemporary design, high-speed WiFi, and all the amenities you need for a comfortable stay. Perfect for
                    both short and long-term stays, the apartment is located minutes away from trendy cafes, restaurants, and
                    excellent transport links.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-3">The space</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 mt-0.5" />
                      <span>2 bedrooms with comfortable double beds</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 mt-0.5" />
                      <span>Modern bathroom with shower</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 mt-0.5" />
                      <span>Fully equipped kitchen</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 mt-0.5" />
                      <span>High-speed WiFi throughout</span>
                    </li>
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="amenities" className="mt-6">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: Wifi, label: 'High-speed WiFi' },
                    { icon: Tv, label: 'Smart TV' },
                    { icon: Coffee, label: 'Coffee maker' },
                    { icon: Utensils, label: 'Full kitchen' },
                    { icon: Users, label: 'Sleeps 4' },
                  ].map((amenity, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                      <amenity.icon className="w-5 h-5 text-gray-600" />
                      <span className="text-gray-700">{amenity.label}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                {displayedReviews.length > 0 ? (
                  <div className="space-y-6">
                    {/* Rating Summary */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="text-center">
                          <div className="text-4xl font-bold">{averageRating.toFixed(1)}</div>
                          <div className="mt-1">{renderStars(averageRating)}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {displayedReviews.length} review{displayedReviews.length !== 1 ? 's' : ''}
                          </div>
                        </div>
                        
                        {categoryAverages && (
                          <div className="flex-1 grid grid-cols-2 gap-3">
                            {Object.entries(categoryAverages).map(([category, rating]) => (
                              <div key={category} className="flex items-center justify-between">
                                <span className="text-sm text-gray-600 capitalize">
                                  {category.replace(/([A-Z])/g, ' $1').trim()}
                                </span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-blue-600 rounded-full"
                                      style={{ width: `${(rating / 10) * 100}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium w-8">{rating.toFixed(1)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Individual Reviews */}
                    <div className="space-y-6">
                      {displayedReviews
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((review) => (
                          <div key={review.id} className="border-b pb-6 last:border-0">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <div className="font-semibold">{review.guestName}</div>
                                <div className="text-sm text-gray-600">
                                  {new Date(review.date).toLocaleDateString('en-US', {
                                    month: 'long',
                                    year: 'numeric'
                                  })}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {renderStars(review.overallRating)}
                                <span className="font-semibold">{review.overallRating.toFixed(1)}</span>
                              </div>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-600">No reviews yet. Be the first to review this property!</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">£150</span>
                  <span className="text-gray-600">/ night</span>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Check-in</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Check-out</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors">
                  Reserve
                </button>

                <p className="text-sm text-gray-600 text-center">You won't be charged yet</p>

                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">£150 × 5 nights</span>
                    <span>£750</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cleaning fee</span>
                    <span>£50</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t">
                    <span>Total</span>
                    <span>£800</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Guest Reviews Section - Standalone */}
        {displayedReviews.length > 0 && (
          <div className="border-t pt-8">
            <h2 className="text-2xl font-bold mb-6">What guests are saying</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedReviews.slice(0, 4).map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-semibold">{review.guestName}</div>
                        <div className="text-sm text-gray-600">
                          {new Date(review.date).toLocaleDateString()}
                        </div>
                      </div>
                      {renderStars(review.overallRating)}
                    </div>
                    <p className="text-gray-700 text-sm line-clamp-3">{review.reviewText}</p>
                    <Badge variant="outline" className="mt-3">{review.channel}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t mt-16 py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">FlexLiving</h3>
              <p className="text-sm text-gray-600">Premium flexible living spaces in London's best locations.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">About</a></li>
                <li><a href="#" className="hover:text-blue-600">Careers</a></li>
                <li><a href="#" className="hover:text-blue-600">Press</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">Help Center</a></li>
                <li><a href="#" className="hover:text-blue-600">Contact Us</a></li>
                <li><a href="#" className="hover:text-blue-600">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">Privacy</a></li>
                <li><a href="#" className="hover:text-blue-600">Terms</a></li>
                <li><a href="#" className="hover:text-blue-600">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-gray-600">
            © 2024 FlexLiving. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}