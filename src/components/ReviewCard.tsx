"use client";

import { Review } from "@/types";
import { format, parseISO } from "date-fns";
import Link from "next/link";

interface ReviewCardProps {
  review: Review;
  isApproved: boolean;
  onToggleApproval: (reviewId: string) => void;
}

export default function ReviewCard({
  review,
  isApproved,
  onToggleApproval,
}: ReviewCardProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), "MMM dd, yyyy");
    } catch {
      return dateString;
    }
  };

  const renderStars = (rating: number | null) => {
    if (rating === null)
      return <span className="text-gray-400">No rating</span>;

    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? "text-yellow-400" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating}/5)</span>
      </div>
    );
  };

  const getChannelColor = (channel: string) => {
    const colors: Record<string, string> = {
      Hostaway: "bg-blue-100 text-blue-800",
      "Booking.com": "bg-green-100 text-green-800",
      VRBO: "bg-purple-100 text-purple-800",
      Airbnb: "bg-red-100 text-red-800",
      Google: "bg-yellow-100 text-yellow-800",
    };
    return colors[channel] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-all duration-200 group">
      {/* Card Header */}
      <div className="p-6 pb-4">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate text-lg">
              {review.listingName}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              by {review.guestName} • {formatDate(review.date)}
            </p>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${getChannelColor(
                review.channel
              )}`}
            >
              {review.channel}
            </span>
            {isApproved && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg
                  className="w-3 h-3 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Live
              </span>
            )}
          </div>
        </div>

        {/* Rating */}
        <div className="mb-4">{renderStars(review.rating)}</div>

        {/* Review Text */}
        <div className="mb-4">
          <p className="text-gray-700 text-sm leading-relaxed line-clamp-4">
            {review.publicReview || "No review text provided."}
          </p>
        </div>

        {/* Categories */}
        {Object.keys(review.categories).length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Category Ratings
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(review.categories)
                .slice(0, 4)
                .map(([category, rating]) => (
                  <div key={category} className="flex justify-between text-sm">
                    <span className="text-gray-600 capitalize truncate">
                      {category}:
                    </span>
                    <span className="font-medium ml-2 text-black">
                      {rating}/5
                    </span>
                  </div>
                ))}
            </div>
            {Object.keys(review.categories).length > 4 && (
              <p className="text-xs text-gray-500 mt-2">
                +{Object.keys(review.categories).length - 4} more categories
              </p>
            )}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 rounded-b-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <span
              className={`text-sm font-medium ${
                isApproved ? "text-green-600" : "text-gray-500"
              }`}
            >
              {isApproved ? "✓ Published" : "● Pending Review"}
            </span>
            {review.listingId && (
              <Link
                href={`/property/${review.listingId}`}
                className="text-teal-600 hover:text-teal-700 text-sm font-medium transition-colors"
              >
                View Property →
              </Link>
            )}
          </div>
          <button
            onClick={() => onToggleApproval(String(review.id))}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isApproved
                ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                : "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
            }`}
          >
            {isApproved ? "Unpublish" : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
