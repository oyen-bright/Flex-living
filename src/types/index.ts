export interface Review {
  id: string | number;
  listingId?: string;
  listingName: string;
  type: "guest-to-host" | "host-to-guest" | "other";
  rating: number | null;
  categories: { [categoryName: string]: number };
  channel: string;
  date: string; // YYYY-MM-DD format
  guestName: string;
  publicReview: string;
  approved: boolean;
}

export interface ApiResponse<T> {
  status: "success" | "error";
  data?: T;
  message?: string;
  details?: any;
}

export interface FilterState {
  dateRange: "all" | "30days" | "90days";
  minRating: number;
  channel: string;
  category: string;
}

export interface Property {
  id: string;
  name: string;
  description: string;
  location: string;
  amenities: string[];
  images: string[];
}
