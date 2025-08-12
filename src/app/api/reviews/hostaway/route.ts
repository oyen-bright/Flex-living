import { NextRequest, NextResponse } from 'next/server';
import { Review, ApiResponse } from '@/types';
import mockReviews from '@/data/mockReviews.json';

// Hostaway API endpoint for reviews
const HOSTAWAY_API_BASE = 'https://api.hostaway.com/v1';

/**
 * Normalize a Hostaway review to our canonical format
 */
function normalizeHostawayReview(review: any): Review {
  return {
    id: review.id || review.reviewId || Math.random().toString(36).substr(2, 9),
    listingId: review.listingId?.toString() || review.listing_id?.toString(),
    listingName: review.listingName || review.listing_name || `Property ${review.listingId}`,
    type: "guest-to-host",
    rating: review.rating || review.overallRating || null,
    categories: review.categories || review.ratings || {},
    channel: "Hostaway",
    date: review.date ? new Date(review.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    guestName: review.guestName || review.guest_name || review.reviewerName || 'Anonymous Guest',
    publicReview: review.comment || review.publicReview || review.review || '',
    approved: review.approved || false
  };
}

/**
 * Fetch reviews from Hostaway API
 */
async function fetchHostawayReviews(): Promise<Review[]> {
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID;
  const apiKey = process.env.HOSTAWAY_API_KEY;
  
  if (!accountId || !apiKey) {
    console.log('Hostaway credentials not provided, falling back to mock data');
    return (mockReviews as Review[]).map((review: Review) => ({
      ...review,
      channel: review.channel || 'Hostaway'
    }));
  }

  try {
    const response = await fetch(`${HOSTAWAY_API_BASE}/reviews?accountId=${accountId}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      // Add timeout
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(`Hostaway API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // If no reviews returned or empty array, use mock data
    if (!data.result || !Array.isArray(data.result) || data.result.length === 0) {
      console.log('No reviews from Hostaway API, using mock data');
      return (mockReviews as Review[]).map((review: Review) => ({
        ...review,
        channel: review.channel || 'Hostaway'
      }));
    }

    return data.result.map(normalizeHostawayReview);
  } catch (error) {
    console.error('Error fetching from Hostaway:', error);
    // Fall back to mock data on any error
    return (mockReviews as Review[]).map((review: Review) => ({
      ...review,
      channel: review.channel || 'Hostaway'
    }));
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const reviews = await fetchHostawayReviews();
    
    const response: ApiResponse<Review[]> = {
      status: "success",
      data: reviews
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('API Route Error:', error);
    
    const errorResponse: ApiResponse<null> = {
      status: "error",
      message: "Failed to fetch reviews",
      details: process.env.NODE_ENV === 'development' ? error : undefined
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
