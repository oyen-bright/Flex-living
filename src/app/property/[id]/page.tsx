"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Review, Property, ApiResponse } from "@/types";
import { getApprovedReviews } from "@/utils/reviewUtils";
import { format, parseISO } from "date-fns";
import properties from "../../../data/properties.json";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { addMonths } from "date-fns";

export default function PropertyPage() {
  const params = useParams();
  const propertyId = params.id as string;

  const [reviews, setReviews] = useState<Review[]>([]);
  const [approvedReviews, setApprovedReviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Find the property data
  const property = (properties as Property[]).find((p) => p.id === propertyId);

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const [selectedRange, setSelectedRange] = useState({
    startDate: new Date(),
    endDate: addMonths(new Date(), 1),
    key: "selection",
  });

  useEffect(() => {
    // Load approved reviews from localStorage
    setApprovedReviews(getApprovedReviews());

    // Fetch all reviews and filter for this property
    async function fetchReviews() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/reviews/hostaway");
        const result: ApiResponse<Review[]> = await response.json();

        if (result.status === "success" && result.data) {
          // Filter reviews for this property only
          const propertyReviews = result.data.filter(
            (review) => review.listingId === propertyId
          );
          setReviews(propertyReviews);
        } else {
          setError(result.message || "Failed to load reviews");
        }
      } catch (err) {
        setError("Failed to fetch reviews");
        console.error("Error fetching reviews:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, [propertyId]);

  // Filter to only show approved reviews
  const approvedPropertyReviews = reviews.filter((review) =>
    approvedReviews.includes(String(review.id))
  );

  const renderStars = (rating: number | null) => {
    if (rating === null) return null;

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
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), "MMMM yyyy");
    } catch {
      return dateString;
    }
  };

  const calculateAverageRating = () => {
    if (approvedPropertyReviews.length === 0) return 0;
    const sum = approvedPropertyReviews.reduce(
      (acc, review) => acc + (review.rating || 0),
      0
    );
    return (sum / approvedPropertyReviews.length).toFixed(2);
  };

  if (!property) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">
            Property Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The property you're looking for doesn't exist.
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
          >
            ← Back to All Listings
          </Link>
        </div>
      </div>
    );
  }

  const totalImages = property.images?.length || 0;
  const additionalImages = Math.max(0, totalImages - 5);

  return (
    <div className="min-h-screen bg-white">
      {/* Header Navigation */}
      <header className="bg-white shadow-sm">
        <div className="w-full px-4 sm:px-6">
          <div className="flex items-center justify-between h-[60px] sm:h-[75px]">
            {/* Logo */}
            <div className="flex items-center">
              <Image
                src="https://bookingenginecdn.hostaway.com/account/attachment/23248-BddESWgpVdQO6tVKU7kAnlJR9DOZAOMKTMYnyDI4O8Y-65d7c78a3af4b?width=600&quality=70&format=webp&v=2"
                alt="Flex Living"
                width={55}
                height={55}
                className="h-[40px] w-[40px] sm:h-[55px] sm:w-[55px]"
              />
            </div>

            {/* Navigation Menu - Hidden on mobile, shown on tablet+ */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link
                href="/"
                className="text-[#164F4C] hover:text-[#164F4C] px-3 py-2 text-[17px] font-semibold"
                style={{ fontFamily: '"Noto Sans", sans-serif' }}
              >
                Flex Living
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                href="/"
                className="text-[#164F4C] hover:text-[#164F4C] px-3 py-2 text-[17px] font-semibold"
                style={{ fontFamily: '"Noto Sans", sans-serif' }}
              >
                All listings
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                href="/about"
                className="text-[#164F4C] hover:text-[#164F4C] px-3 py-2 text-[17px] font-semibold"
                style={{ fontFamily: '"Noto Sans", sans-serif' }}
              >
                About Us
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                href="/contact"
                className="text-[#164F4C] hover:text-[#164F4C] px-3 py-2 text-[17px] font-semibold"
                style={{ fontFamily: '"Noto Sans", sans-serif' }}
              >
                Contact Us
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2">
              <svg
                className="w-6 h-6 text-[#164F4C]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
        {/* Shadow under header */}
        <div className="h-px bg-gray-200"></div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Image Gallery */}
        <div className="py-4 sm:py-6">
          <div className="relative grid grid-cols-1 sm:grid-cols-4 gap-2 overflow-hidden">
            {/* Main Large Image */}
            <div className="sm:col-span-2 relative h-[250px] sm:h-[400px]">
              {property.images && property.images.length > 0 ? (
                <Image
                  src={property.images[0]}
                  alt={property.name}
                  fill
                  className="object-cover rounded-2xl sm:rounded-3xl"
                  priority
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-200 text-gray-400 rounded-2xl sm:rounded-3xl">
                  <span>No image available</span>
                </div>
              )}

              {/* Overlay buttons on main image */}
              <div className="absolute top-3 left-3 sm:top-5 sm:left-5">
                <Link
                  href="/"
                  className="bg-red-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  All listings
                </Link>
              </div>

              {/* Rating Badge */}
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                <div
                  className="text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium flex items-center"
                  style={{ backgroundColor: "rgb(22, 79, 76)" }}
                >
                  <span>4.90</span>
                  <span className="ml-1">★</span>
                </div>
              </div>
            </div>

            {/* Grid of 4 smaller images - Hidden on mobile */}
            <div className="hidden sm:grid sm:col-span-2 grid-cols-2 gap-2">
              {property.images &&
                property.images.slice(1, 5).map((image, index) => (
                  <div key={index} className="relative h-[196px]">
                    <Image
                      src={image}
                      alt={`${property.name} ${index + 2}`}
                      fill
                      className="object-cover rounded-3xl"
                    />
                    {/* Photo counter on last image */}
                    {index === 3 && additionalImages > 0 && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-3xl">
                        <span className="text-white font-medium text-lg">
                          + {additionalImages + 19} more photos
                        </span>
                      </div>
                    )}
                  </div>
                ))}

              {/* Fill empty slots if needed */}
              {property.images &&
                property.images.length < 5 &&
                Array.from({ length: 4 - (property.images.length - 1) }).map(
                  (_, index) => (
                    <div
                      key={`empty-${index}`}
                      className="relative h-[196px] bg-gray-100 rounded-3xl"
                    >
                      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                        No image
                      </div>
                    </div>
                  )
                )}
            </div>

            {/* Mobile Photo Counter */}
            <div className="sm:hidden mt-2 text-center">
              <button className="text-gray-600 text-sm underline">
                View all {totalImages} photos
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
          {/* Main Content */}
          <div className="lg:col-span-1 space-y-8">
            {/* Property Title and Basic Info */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {property.name}
              </h1>
              <div className="flex items-center text-gray-600 text-lg mb-4">
                <span>Apartment</span>
                <span className="mx-2">·</span>
                <span>5 guests</span>
                <span className="mx-2">·</span>
                <span>2 bedrooms</span>
                <span className="mx-2">·</span>
                <span>2 bathrooms</span>
              </div>
              {approvedPropertyReviews.length > 0 && (
                <div className="flex items-center text-lg">
                  <div className="flex items-center">
                    <svg
                      className="w-7 h-7 text-yellow-400 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-bold text-gray-900">
                      {calculateAverageRating()}
                    </span>
                  </div>
                  <span className="mx-2 text-gray-400">·</span>
                  <span className="text-gray-600 underline cursor-pointer font-medium">
                    {approvedPropertyReviews.length} review
                    {approvedPropertyReviews.length !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>

            {/* Property Description */}
            <div className="mb-7">
              <p className="text-gray-700 text-lg leading-relaxed">
                {property.description}
              </p>
            </div>
            {/* Show More Button */}
            <div className="inline-flex items-center px-5 py-3 border hover:bg-gray-50 border-gray-100 rounded-3xl text-gray-700 bg-white hover:bg-gray-50 transition-colors font-medium ">
              <span>Show more</span>
            </div>

            <hr className="mb-10 border-gray-200" />

            {/* Amenities */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Amenities
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {property.amenities.slice(0, 6).map((amenity, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-6 h-6 mr-4">
                      {/* WiFi Icon */}
                      {amenity.toLowerCase().includes("wifi") && (
                        <svg
                          className="w-6 h-6 text-gray-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
                          />
                        </svg>
                      )}
                      {/* Kitchen Icon */}
                      {amenity.toLowerCase().includes("kitchen") && (
                        <svg
                          className="w-6 h-6 text-gray-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      )}
                      {/* Washer Icon */}
                      {amenity.toLowerCase().includes("washer") && (
                        <svg
                          className="w-6 h-6 text-gray-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            cx="12"
                            cy="12"
                            r="9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                          />
                          <circle
                            cx="12"
                            cy="12"
                            r="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                          />
                        </svg>
                      )}
                      {/* AC Icon */}
                      {amenity.toLowerCase().includes("air") && (
                        <svg
                          className="w-6 h-6 text-gray-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                          />
                        </svg>
                      )}
                      {/* TV Icon */}
                      {amenity.toLowerCase().includes("tv") && (
                        <svg
                          className="w-6 h-6 text-gray-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect
                            x="2"
                            y="3"
                            width="20"
                            height="14"
                            rx="2"
                            ry="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                          />
                          <line
                            x1="8"
                            y1="21"
                            x2="16"
                            y2="21"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                          />
                          <line
                            x1="12"
                            y1="17"
                            x2="12"
                            y2="21"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                          />
                        </svg>
                      )}
                      {/* Default Icon */}
                      {!amenity.toLowerCase().includes("wifi") &&
                        !amenity.toLowerCase().includes("kitchen") &&
                        !amenity.toLowerCase().includes("washer") &&
                        !amenity.toLowerCase().includes("air") &&
                        !amenity.toLowerCase().includes("tv") && (
                          <svg
                            className="w-6 h-6 text-gray-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}
                    </div>
                    <span className="text-gray-700 text-lg">{amenity}</span>
                  </div>
                ))}
              </div>

              {/* Show All Amenities Button */}
              <button className="inline-flex items-center px-5 py-3 border border-gray-100 rounded-3xl text-gray-700 bg-white hover:bg-gray-50 transition-colors font-medium ">
                Show all {property.amenities.length} amenities
              </button>

              <br />
              <hr className="my-8 border-gray-200" />
            </div>

            {/* Available Days Calendar */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Available days
              </h2>
              <div className="mb-8">
                {/* Responsive Calendar UI */}
                <div className="flex flex-col items-center">
                  <div className="flex flex-col sm:flex-row gap-8 w-full max-w-2xl">
                    {/* Left Month (always shown) */}
                    <div className="flex-1">
                      <div className="grid grid-cols-7 gap-2 mb-2">
                        {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
                          <div
                            key={d}
                            className="text-center font-semibold text-[#164F4C]"
                          >
                            {d}
                          </div>
                        ))}
                        {/* Example days for June 2024 (1st starts Saturday) */}
                        {Array.from({ length: 6 }).map((_, i) => (
                          <div key={`empty-left-${i}`} />
                        ))}
                        {Array.from({ length: 30 }).map((_, i) => (
                          <button
                            key={i + 1}
                            className="rounded-full w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-[#164F4C] hover:text-white transition-colors font-medium"
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>
                      <div className="text-center text-gray-500 font-medium mb-2">
                        August 2025
                      </div>
                    </div>
                    {/* Right Month (hidden on mobile) */}
                    <div className="flex-1 hidden sm:block">
                      <div className="grid grid-cols-7 gap-2 mb-2">
                        {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
                          <div
                            key={d}
                            className="text-center font-semibold text-[#164F4C]"
                          >
                            {d}
                          </div>
                        ))}
                        {/* Example days for July 2024 (1st starts Monday) */}
                        {Array.from({ length: 1 }).map((_, i) => (
                          <div key={`empty-right-${i}`} />
                        ))}
                        {Array.from({ length: 31 }).map((_, i) => (
                          <button
                            key={i + 1}
                            className="rounded-full w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-[#164F4C] hover:text-white transition-colors font-medium"
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>
                      <div className="text-center text-gray-500 font-medium mb-2">
                        September 2025
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-center">
                Select check-in and check-out dates
              </p>
            </div>

            <br />
            <hr className="mt-4 mb-8 border-gray-200" />
            {/* Reviews Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Reviews</h2>

              {loading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading reviews...</p>
                </div>
              )}

              {!loading && approvedPropertyReviews.length > 0 && (
                <div className="space-y-8">
                  {/* Reviews Summary */}
                  <div className="flex items-center mb-8">
                    {/* Star Icon */}
                    <svg
                      className="w-7 h-7 text-yellow-400 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-2xl font-bold text-gray-900">
                      {calculateAverageRating()}
                    </span>
                    <span className="ml-3 text-gray-600 text-lg">
                      ({approvedPropertyReviews.length})
                    </span>
                  </div>

                  {/* Individual Reviews */}
                  <div className="space-y-8">
                    {approvedPropertyReviews
                      .slice(0, 5)
                      .map((review, index) => (
                        <div key={review.id} className="space-y-3">
                          <div className="flex items-center text-gray-600">
                            {/* Star icons for review rating */}
                            <span className="flex mr-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= (review.rating ?? 0)
                                      ? "text-yellow-400"
                                      : "text-gray-300"
                                  }`}
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </span>
                            <span className="font-medium text-gray-900">·</span>
                            <span className="ml-2 font-medium text-gray-900">
                              {review.guestName}
                            </span>
                            <span className="ml-2">·</span>
                            <span className="ml-2">
                              {formatDate(review.date)}
                            </span>
                          </div>

                          <div className="text-gray-700 text-lg leading-relaxed">
                            {review.publicReview.length > 300 ? (
                              <>
                                {review.publicReview.substring(0, 300)}...
                                <button className="text-black underline font-medium ml-1 hover:bg-gray-50">
                                  Show more
                                </button>
                              </>
                            ) : (
                              review.publicReview
                            )}
                          </div>
                        </div>
                      ))}
                  </div>

                  {approvedPropertyReviews.length > 5 && (
                    <div className="mt-8">
                      <button className="text-black underline font-medium text-lg">
                        Show all {approvedPropertyReviews.length} reviews
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!loading && approvedPropertyReviews.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">
                    No reviews available yet.
                  </p>
                </div>
              )}
            </div>

            <br />
            <hr className="my-8 border-gray-200" />
            {/* Map Location */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Location
              </h2>
              <div className="bg-gray-100 h-96 rounded-lg flex items-center justify-center">
                <span className="text-gray-500"></span>
              </div>
            </div>

            <hr className="my-8 border-gray-200" />
            {/* Good to know */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Good to know
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">
                    House Rules
                  </h3>
                  <div className="text-gray-700 text-lg grid grid-cols-2 gap-x-8 gap-y-1">
                    <div>Check-in: 3 pm</div>
                    <div>Check-out: 10 am</div>
                    <div>Pets: not allowed</div>
                    <div>Smoking inside: not allowed</div>
                  </div>
                  <button className="inline-flex items-center px-5 py-3 border my-3 border-gray-100 rounded-3xl hover:bg-gray-50 text-gray-700 bg-white hover:bg-gray-50 transition-colors font-medium ">
                    <span>Show more</span>
                  </button>
                </div>

                <div className="mt-6">
                  <h3 className="font-bold text-gray-900 text-lg mb-2">
                    Cancellation Policy
                  </h3>
                  <div className="text-gray-700 text-lg">
                    100% refund up to 14 days before arrival
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Booking Card */}
          <div className="lg:col-span-1 flex lg:justify-end justify-center items-start">
            <div className="sticky top-10">
              <div
                className="rounded-3xl shadow-lg"
                style={{
                  backgroundColor: "rgb(255, 255, 255)",
                  border: "0.555556px solid rgb(220, 220, 220)",
                  borderRadius: "24px",
                  boxShadow: "rgba(67, 67, 67, 0.1) 0px 4px 16px 0px",
                  color: "rgb(5, 51, 49)",
                  fontFamily: '"Noto Sans", sans-serif',
                  height: "258.776px",
                  padding: "40px 32px",
                  width: "464.34px",
                }}
              >
                <div className="text-center mb-6">
                  <div className="text-[12.8px] text-gray-600 mb-6">
                    Select dates and number of guests to see the total price per
                    night
                  </div>

                  {/* Date and Guest Selection Row */}
                  <div className="flex items-center gap-4 mb-6">
                    {/* Calendar Icon + Select Dates */}
                    <div className="flex items-center flex-1 border border-gray-300 rounded-lg px-4 py-3">
                      <svg
                        className="w-5 h-5 text-gray-400 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <rect
                          x="3"
                          y="4"
                          width="18"
                          height="18"
                          rx="2"
                          ry="2"
                        />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span className="text-gray-700">Select dates</span>
                    </div>

                    {/* People Icon + Number */}
                    <div className="flex items-center border border-gray-300 rounded-lg px-4 py-3">
                      <svg
                        className="w-5 h-5 text-gray-400 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="8.5" cy="7" r="4" />
                        <path d="M20 8v6M23 11h-6" />
                      </svg>
                      <span className="text-gray-700">1</span>
                    </div>
                  </div>

                  {/* Buttons Row */}
                  <div className="flex gap-3 ">
                    {/* Book Now Button */}
                    <button
                      className="flex-1 text-white py-3 px-6 rounded-3xl font-medium transition-colors"
                      style={{ backgroundColor: "rgb(22, 79, 76)" }}
                    >
                      Book Now
                    </button>

                    {/* Send Inquiry Button */}
                    <button className="flex-1 border border-gray-100 text-gray-700 py-3 px-6 rounded-3xl font-medium hover:bg-gray-50 transition-colors">
                      Send Inquiry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-gray-600">
            {/* Footer Logo - moved to left */}
            <div className="mb-4 md:mb-0">
              <Image
                src="https://bookingenginecdn.hostaway.com/account/attachment/23248-BddESWgpVdQO6tVKU7kAnlJR9DOZAOMKTMYnyDI4O8Y-65d7c78a3af4b?width=600&quality=70&format=webp&v=2"
                alt="Flex Living"
                width={100}
                height={100}
                className="h-[100px] w-[100px]"
              />
            </div>

            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4">
              <Link
                href="/privacy"
                className="hover:text-gray-900 text-[18.42px]"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="hover:text-gray-900 text-[18.42px]"
              >
                Terms and conditions
              </Link>
            </div>

            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <a href="tel:+447723745646" className="hover:text-gray-900">
                +447723745646
              </a>
              <a
                href="mailto:info@theflexliving.com"
                className="hover:text-gray-900"
              >
                info@theflexliving.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
