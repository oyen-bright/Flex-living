import { NextRequest, NextResponse } from 'next/server';
import { Review, ApiResponse } from '@/types';

// Google Places API endpoint
const GOOGLE_PLACES_API_BASE = 'https://maps.googleapis.com/maps/api/place';

/**
 * Normalize a Google review to our canonical format
 */
function normalizeGoogleReview(review: any, placeId: string): Review {
  return {
    id: `google-${review.time || Math.random().toString(36).substr(2, 9)}`,
    listingId: placeId,
    listingName: `Property ${placeId}`,
    type: "guest-to-host",
    rating: review.rating || null,
    categories: {
      overall: review.rating || 0
    },
    channel: "Google",
    date: review.time ? new Date(review.time * 1000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    guestName: review.author_name || 'Anonymous Guest',
    publicReview: review.text || '',
    approved: false
  };
}

/**
 * Fetch reviews from Google Places API
 */
async function fetchGoogleReviews(placeId: string): Promise<Review[]> {
  const apiKey = process.env.GOOGLE_API_KEY;
  
  if (!apiKey) {
    throw new Error('Google API key not configured');
  }

  try {
    const url = `${GOOGLE_PLACES_API_BASE}/details/json?place_id=${placeId}&fields=reviews&key=${apiKey}`;
    
    const response = await fetch(url, {
      // Add timeout
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(`Google Places API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.status !== 'OK') {
      throw new Error(`Google Places API returned status: ${data.status}. ${data.error_message || ''}`);
    }

    if (!data.result || !data.result.reviews || !Array.isArray(data.result.reviews)) {
      return [];
    }

    return data.result.reviews.map((review: any) => normalizeGoogleReview(review, placeId));
  } catch (error) {
    console.error('Error fetching from Google Places API:', error);
    throw error;
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const placeId = searchParams.get('placeId');
    
    if (!placeId) {
      const errorResponse: ApiResponse<null> = {
        status: "error",
        message: "placeId parameter is required",
        details: "Please provide a valid Google Places place_id parameter"
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const reviews = await fetchGoogleReviews(placeId);
    
    const response: ApiResponse<Review[]> = {
      status: "success",
      data: reviews
    };
    
    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Google Reviews API Route Error:', error);
    
    let statusCode = 502;
    let message = "Failed to fetch Google reviews";
    let details = undefined;

    if (error.message?.includes('Google API key not configured')) {
      statusCode = 500;
      message = "Google API key not configured";
      details = "Please set GOOGLE_API_KEY environment variable";
    } else if (error.message?.includes('INVALID_REQUEST') || error.message?.includes('NOT_FOUND')) {
      statusCode = 400;
      message = "Invalid place ID";
      details = "The provided place_id is invalid or not found";
    } else if (error.message?.includes('OVER_QUERY_LIMIT')) {
      statusCode = 429;
      message = "Google API quota exceeded";
      details = "Please try again later or upgrade your Google API quota";
    }
    
    const errorResponse: ApiResponse<null> = {
      status: "error",
      message,
      details: process.env.NODE_ENV === 'development' ? details || error.message : details
    };
    
    return NextResponse.json(errorResponse, { status: statusCode });
  }
}
