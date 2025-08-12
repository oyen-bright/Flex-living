import { Review, FilterState } from '@/types';
import { subDays, parseISO, isAfter } from 'date-fns';

export function getApprovedReviews(): string[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('approvedReviews');
  return stored ? JSON.parse(stored) : [];
}

export function setApprovedReviews(approvedIds: string[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('approvedReviews', JSON.stringify(approvedIds));
}

export function toggleReviewApproval(reviewId: string): string[] {
  const approved = getApprovedReviews();
  const isApproved = approved.includes(reviewId);
  
  const updated = isApproved 
    ? approved.filter(id => id !== reviewId)
    : [...approved, reviewId];
  
  setApprovedReviews(updated);
  return updated;
}

export function filterReviews(reviews: Review[], filters: FilterState): Review[] {
  return reviews.filter(review => {
    // Date filter
    if (filters.dateRange !== 'all') {
      const reviewDate = parseISO(review.date);
      const daysAgo = filters.dateRange === '30days' ? 30 : 90;
      const cutoffDate = subDays(new Date(), daysAgo);
      if (!isAfter(reviewDate, cutoffDate)) return false;
    }
    
    // Rating filter
    if (review.rating !== null && review.rating < filters.minRating) {
      return false;
    }
    
    // Channel filter
    if (filters.channel !== 'all' && review.channel !== filters.channel) {
      return false;
    }
    
    // Category filter (check if review has this category)
    if (filters.category !== 'all' && !review.categories[filters.category]) {
      return false;
    }
    
    return true;
  });
}

export function sortReviews(reviews: Review[], sortBy: 'date' | 'rating', order: 'asc' | 'desc' = 'desc'): Review[] {
  return [...reviews].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'date') {
      const dateA = parseISO(a.date);
      const dateB = parseISO(b.date);
      comparison = dateA.getTime() - dateB.getTime();
    } else if (sortBy === 'rating') {
      const ratingA = a.rating || 0;
      const ratingB = b.rating || 0;
      comparison = ratingA - ratingB;
    }
    
    return order === 'desc' ? -comparison : comparison;
  });
}

export function getUniqueChannels(reviews: Review[]): string[] {
  const channels = new Set(reviews.map(review => review.channel));
  return Array.from(channels).sort();
}

export function getUniqueCategories(reviews: Review[]): string[] {
  const categories = new Set<string>();
  reviews.forEach(review => {
    Object.keys(review.categories).forEach(category => {
      categories.add(category);
    });
  });
  return Array.from(categories).sort();
}

export function calculateAverageRating(reviews: Review[]): number {
  const validRatings = reviews.filter(r => r.rating !== null).map(r => r.rating!);
  if (validRatings.length === 0) return 0;
  return validRatings.reduce((sum, rating) => sum + rating, 0) / validRatings.length;
}

export function getReviewsForProperty(reviews: Review[], propertyId: string): Review[] {
  return reviews.filter(review => review.listingId === propertyId);
}
