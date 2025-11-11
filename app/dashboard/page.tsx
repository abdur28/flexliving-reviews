'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Filter } from 'lucide-react';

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
    respectHouseRules?: number;
  };
  date: string;
  channel: string;
  type: string;
  status: string;
  isApproved: boolean;
}

interface PropertyStats {
  propertyName: string;
  averageRating: number;
  totalReviews: number;
  approvedReviews: number;
  recentTrend: 'up' | 'down' | 'stable';
  categories: {
    [key: string]: number;
  };
}

export default function ManagerDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date-desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [approvedReviews, setApprovedReviews] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchReviews();
    fetchApprovedReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews/hostaway');
      const data = await response.json();
      if (data.success) {
        setReviews(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedReviews = async () => {
    try {
      const response = await fetch('/api/reviews/approvals');
      const data = await response.json();
      if (data.success) {
        setApprovedReviews(new Set(data.approvedReviews));
      }
    } catch (error) {
      console.error('Failed to fetch approved reviews:', error);
    }
  };

  const toggleApproval = async (reviewId: number) => {
    const isCurrentlyApproved = approvedReviews.has(reviewId);
    
    try {
      const response = await fetch('/api/reviews/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId, approved: !isCurrentlyApproved })
      });

      if (response.ok) {
        const newApproved = new Set(approvedReviews);
        if (isCurrentlyApproved) {
          newApproved.delete(reviewId);
        } else {
          newApproved.add(reviewId);
        }
        setApprovedReviews(newApproved);
      }
    } catch (error) {
      console.error('Failed to toggle approval:', error);
    }
  };

  // Calculate property statistics
  const propertyStats = useMemo((): PropertyStats[] => {
    const statsMap = new Map<string, PropertyStats>();

    reviews.forEach(review => {
      if (!statsMap.has(review.propertyName)) {
        statsMap.set(review.propertyName, {
          propertyName: review.propertyName,
          averageRating: 0,
          totalReviews: 0,
          approvedReviews: 0,
          recentTrend: 'stable',
          categories: {}
        });
      }

      const stats = statsMap.get(review.propertyName)!;
      stats.totalReviews++;
      stats.averageRating += review.overallRating;
      
      if (approvedReviews.has(review.id)) {
        stats.approvedReviews++;
      }

      // Aggregate category ratings
      Object.entries(review.ratings).forEach(([category, rating]) => {
        if (!stats.categories[category]) {
          stats.categories[category] = 0;
        }
        stats.categories[category] += rating;
      });
    });

    // Calculate averages and trends
    statsMap.forEach(stats => {
      stats.averageRating = stats.averageRating / stats.totalReviews;
      
      Object.keys(stats.categories).forEach(category => {
        stats.categories[category] = stats.categories[category] / stats.totalReviews;
      });

      // Calculate trend based on recent reviews
      const propertyReviews = reviews
        .filter(r => r.propertyName === stats.propertyName)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      if (propertyReviews.length >= 3) {
        const recentAvg = (propertyReviews[0].overallRating + propertyReviews[1].overallRating) / 2;
        const olderAvg = propertyReviews[2].overallRating;
        
        if (recentAvg > olderAvg + 0.3) stats.recentTrend = 'up';
        else if (recentAvg < olderAvg - 0.3) stats.recentTrend = 'down';
      }
    });

    return Array.from(statsMap.values()).sort((a, b) => b.averageRating - a.averageRating);
  }, [reviews, approvedReviews]);

  // Get unique properties and channels
  const properties = useMemo(() => {
    return Array.from(new Set(reviews.map(r => r.propertyName))).sort();
  }, [reviews]);

  const channels = useMemo(() => {
    return Array.from(new Set(reviews.map(r => r.channel))).sort();
  }, [reviews]);

  // Filter and sort reviews
  const filteredAndSortedReviews = useMemo(() => {
    let filtered = reviews;

    // Property filter
    if (selectedProperty !== 'all') {
      filtered = filtered.filter(r => r.propertyName === selectedProperty);
    }

    // Channel filter
    if (selectedChannel !== 'all') {
      filtered = filtered.filter(r => r.channel === selectedChannel);
    }

    // Rating filter
    if (ratingFilter !== 'all') {
      const rating = parseInt(ratingFilter);
      filtered = filtered.filter(r => Math.floor(r.overallRating) === rating);
    }

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(r => 
        r.reviewText.toLowerCase().includes(term) ||
        r.guestName.toLowerCase().includes(term) ||
        r.propertyName.toLowerCase().includes(term)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'date-asc':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'rating-desc':
          return b.overallRating - a.overallRating;
        case 'rating-asc':
          return a.overallRating - b.overallRating;
        default:
          return 0;
      }
    });

    return filtered;
  }, [reviews, selectedProperty, selectedChannel, ratingFilter, sortBy, searchTerm]);

  // Identify recurring issues
  const recurringIssues = useMemo(() => {
    const issues: { issue: string; count: number; properties: string[] }[] = [];
    const keywords = ['noise', 'wifi', 'shower', 'maintenance', 'pressure', 'unstable', 'broken'];

    keywords.forEach(keyword => {
      const matchingReviews = reviews.filter(r => 
        r.reviewText.toLowerCase().includes(keyword) && r.overallRating < 4
      );
      
      if (matchingReviews.length > 0) {
        issues.push({
          issue: keyword,
          count: matchingReviews.length,
          properties: Array.from(new Set(matchingReviews.map(r => r.propertyName)))
        });
      }
    });

    return issues.sort((a, b) => b.count - a.count);
  }, [reviews]);

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900">Reviews Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage and monitor guest reviews across all properties</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{reviews.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Average Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-3xl font-bold">
                  {(reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length).toFixed(1)}
                </div>
                {renderStars(reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Approved for Display</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{approvedReviews.size}</div>
              <p className="text-sm text-gray-600 mt-1">
                {Math.round((approvedReviews.size / reviews.length) * 100)}% of total
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Properties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{properties.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="reviews" className="space-y-6">
          <TabsList>
            <TabsTrigger value="reviews">All Reviews</TabsTrigger>
            <TabsTrigger value="properties">Property Performance</TabsTrigger>
            <TabsTrigger value="insights">Insights & Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="reviews" className="space-y-4">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filters & Sorting
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Search</label>
                    <Input
                      placeholder="Search reviews..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Property</label>
                    <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Properties</SelectItem>
                        {properties.map(property => (
                          <SelectItem key={property} value={property}>{property}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Channel</label>
                    <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Channels</SelectItem>
                        {channels.map(channel => (
                          <SelectItem key={channel} value={channel}>{channel}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Rating</label>
                    <Select value={ratingFilter} onValueChange={setRatingFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Ratings</SelectItem>
                        <SelectItem value="5">5 Stars</SelectItem>
                        <SelectItem value="4">4 Stars</SelectItem>
                        <SelectItem value="3">3 Stars</SelectItem>
                        <SelectItem value="2">2 Stars</SelectItem>
                        <SelectItem value="1">1 Star</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date-desc">Newest First</SelectItem>
                        <SelectItem value="date-asc">Oldest First</SelectItem>
                        <SelectItem value="rating-desc">Highest Rating</SelectItem>
                        <SelectItem value="rating-asc">Lowest Rating</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reviews List */}
            <div className="text-sm text-gray-600 mb-2">
              Showing {filteredAndSortedReviews.length} of {reviews.length} reviews
            </div>
            
            <div className="space-y-4">
              {filteredAndSortedReviews.map(review => (
                <Card key={review.id} className={approvedReviews.has(review.id) ? 'border-green-200 bg-green-50/30' : ''}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-lg">{review.propertyName}</h3>
                              <Badge variant="outline">{review.channel}</Badge>
                              {approvedReviews.has(review.id) && (
                                <Badge className="bg-green-600">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Approved
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                              <span>{review.guestName}</span>
                              <span>•</span>
                              <span>{new Date(review.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {renderStars(review.overallRating)}
                            <span className="font-semibold text-lg">{review.overallRating.toFixed(1)}</span>
                          </div>
                        </div>
                        
                        <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>
                        
                        <div className="flex flex-wrap gap-3 pt-2">
                          {Object.entries(review.ratings).map(([category, rating]) => (
                            <div key={category} className="flex items-center gap-2 text-sm">
                              <span className="text-gray-600 capitalize">
                                {category.replace(/([A-Z])/g, ' $1').trim()}:
                              </span>
                              <span className="font-medium">{rating}/10</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center gap-2">
                        <Button
                          variant={approvedReviews.has(review.id) ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleApproval(review.id)}
                          className="w-32"
                        >
                          {approvedReviews.has(review.id) ? 'Approved' : 'Approve'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="properties" className="space-y-4">
            {propertyStats.map(stats => (
              <Card key={stats.propertyName}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{stats.propertyName}</CardTitle>
                      <CardDescription>
                        {stats.totalReviews} reviews • {stats.approvedReviews} approved for display
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      {stats.recentTrend === 'up' && (
                        <Badge className="bg-green-600">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          Trending Up
                        </Badge>
                      )}
                      {stats.recentTrend === 'down' && (
                        <Badge variant="destructive">
                          <TrendingDown className="w-3 h-3 mr-1" />
                          Trending Down
                        </Badge>
                      )}
                      <div className="flex items-center gap-2">
                        {renderStars(stats.averageRating)}
                        <span className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {Object.entries(stats.categories).map(([category, rating]) => (
                      <div key={category} className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{rating.toFixed(1)}</div>
                        <div className="text-sm text-gray-600 capitalize mt-1">
                          {category.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  Recurring Issues
                </CardTitle>
                <CardDescription>
                  Common complaints mentioned in lower-rated reviews
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recurringIssues.length > 0 ? (
                  <div className="space-y-4">
                    {recurringIssues.map((issue, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <div>
                          <div className="font-semibold capitalize text-amber-900">{issue.issue}</div>
                          <div className="text-sm text-amber-700 mt-1">
                            Mentioned in {issue.count} review{issue.count > 1 ? 's' : ''}
                          </div>
                          <div className="text-xs text-amber-600 mt-1">
                            Affected properties: {issue.properties.join(', ')}
                          </div>
                        </div>
                        <Badge variant="destructive">{issue.count}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">No recurring issues detected. Great job!</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
                <CardDescription>Average ratings by booking channel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {channels.map(channel => {
                    const channelReviews = reviews.filter(r => r.channel === channel);
                    const avgRating = channelReviews.reduce((sum, r) => sum + r.overallRating, 0) / channelReviews.length;
                    
                    return (
                      <div key={channel} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-medium w-32">{channel}</span>
                          {renderStars(avgRating)}
                          <span className="font-semibold">{avgRating.toFixed(1)}</span>
                        </div>
                        <span className="text-sm text-gray-600">{channelReviews.length} reviews</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}