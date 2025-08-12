"use client";

import { Review } from "@/types";
import { format, parseISO } from "date-fns";
import Link from "next/link";

interface ReviewTableProps {
  reviews: Review[];
  approvedReviews: string[];
  onToggleApproval: (reviewId: string) => void;
  sortBy: "date" | "rating";
  sortOrder: "asc" | "desc";
  onSort: (column: "date" | "rating") => void;
}

export default function ReviewTable({
  reviews,
  approvedReviews,
  onToggleApproval,
  sortBy,
  sortOrder,
  onSort,
}: ReviewTableProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), "MMM dd, yyyy");
    } catch {
      return dateString;
    }
  };

  const renderStars = (rating: number | null) => {
    if (rating === null) return <span className="text-gray-400">—</span>;

    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-3 h-3 ${
              star <= rating ? "text-yellow-400" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        <span className="ml-1 text-xs text-gray-600">{rating}</span>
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

  const SortButton = ({
    column,
    children,
  }: {
    column: "date" | "rating";
    children: React.ReactNode;
  }) => (
    <button
      onClick={() => onSort(column)}
      className="flex items-center space-x-1 text-left font-medium text-gray-900 hover:text-gray-700"
    >
      <span>{children}</span>
      {sortBy === column && (
        <svg
          className={`w-4 h-4 ${
            sortOrder === "desc" ? "transform rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 15l7-7 7 7"
          />
        </svg>
      )}
    </button>
  );

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No reviews found matching your filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      {/* List Layout */}
      <div className="divide-y divide-gray-200">
        {reviews.map((review, index) => {
          const isApproved = approvedReviews.includes(String(review.id));
          return (
            <div
              key={review.id}
              className="p-6 hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-start justify-between">
                {/* Left Side - Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {review.listingName}
                    </h3>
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
                        Approved
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                    <span className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      {review.guestName}
                    </span>
                    <span className="flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      {formatDate(review.date)}
                    </span>
                    {review.listingId && (
                      <Link
                        href={`/property/${review.listingId}`}
                        className="flex items-center text-teal-600 hover:text-teal-700 font-medium"
                      >
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                        View Property
                      </Link>
                    )}
                  </div>

                  <div className="mb-3">{renderStars(review.rating)}</div>

                  <p className="text-gray-700 line-clamp-2 mb-3">
                    {review.publicReview || "No review text provided."}
                  </p>

                  {/* Category Ratings */}
                  {Object.keys(review.categories).length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {Object.entries(review.categories)
                        .slice(0, 3)
                        .map(([category, rating]) => (
                          <div
                            key={category}
                            className="flex items-center text-xs text-gray-600"
                          >
                            <span className="capitalize mr-1">{category}:</span>
                            <span className="font-medium text-black">
                              {rating}/5
                            </span>
                          </div>
                        ))}
                      {Object.keys(review.categories).length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{Object.keys(review.categories).length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Side - Actions */}
                <div className="ml-6 flex flex-col items-end space-y-2">
                  <button
                    onClick={() => onToggleApproval(String(review.id))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isApproved
                        ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                        : "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
                    }`}
                  >
                    {isApproved ? "Unapprove" : "Approve"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
