"use client";

import { useState, useEffect } from "react";
import { Review, FilterState, ApiResponse, Property } from "@/types";
import {
  getApprovedReviews,
  setApprovedReviews,
  filterReviews,
  sortReviews,
  calculateAverageRating,
} from "@/utils/reviewUtils";
import Link from "next/link";
import Filters from "@/components/Filters";
import ReviewTable from "@/components/ReviewTable";
import ReviewCard from "@/components/ReviewCard";
import TrendsChart from "@/components/TrendsChart";
import properties from "../data/properties.json";

export default function Dashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [approvedReviews, setApprovedReviewsState] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "cards" | "analytics">(
    "analytics"
  );
  const [sortBy, setSortBy] = useState<"date" | "rating">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedProperty, setSelectedProperty] = useState<string>("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    reviewId: string;
    action: "approve" | "unapprove";
    reviewText: string;
  }>({
    isOpen: false,
    reviewId: "",
    action: "approve",
    reviewText: "",
  });
  const [filters, setFilters] = useState<FilterState>({
    dateRange: "all",
    minRating: 1,
    channel: "all",
    category: "all",
  });

  // Load approved reviews from localStorage on component mount
  useEffect(() => {
    setApprovedReviewsState(getApprovedReviews());
  }, []);

  // Fetch reviews from API
  useEffect(() => {
    async function fetchReviews() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/reviews/hostaway");
        const result: ApiResponse<Review[]> = await response.json();

        if (result.status === "success" && result.data) {
          setReviews(result.data);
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
  }, []);

  const handleToggleApproval = async (reviewId: string) => {
    const review = reviews.find((r) => String(r.id) === reviewId);
    const isCurrentlyApproved = approvedReviews.includes(reviewId);
    const action = isCurrentlyApproved ? "unapprove" : "approve";

    // Show confirmation modal
    setConfirmationModal({
      isOpen: true,
      reviewId,
      action,
      reviewText: review?.publicReview || "No review text available",
    });
  };

  const confirmToggleApproval = async () => {
    const { reviewId, action } = confirmationModal;
    const isApproving = action === "approve";

    const currentApproved = getApprovedReviews();
    const newApproved = isApproving
      ? [...currentApproved, reviewId]
      : currentApproved.filter((id) => id !== reviewId);

    // Update local state and localStorage
    setApprovedReviews(newApproved);
    setApprovedReviewsState(newApproved);

    // Close modal
    setConfirmationModal({
      isOpen: false,
      reviewId: "",
      action: "approve",
      reviewText: "",
    });

    try {
      await fetch("/api/reviews/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reviewId, approve: isApproving }),
      });
    } catch (err) {
      console.warn("Failed to sync approval with server:", err);
    }
  };

  const handleSort = (column: "date" | "rating") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  // Apply filters and sorting
  const filteredReviews = filterReviews(reviews, filters);
  const sortedReviews = sortReviews(filteredReviews, sortBy, sortOrder);

  // Filter by selected property
  const propertyFilteredReviews =
    selectedProperty === "all"
      ? sortedReviews
      : sortedReviews.filter((review) => review.listingId === selectedProperty);

  // Calculate stats
  const totalReviews = reviews.length;
  const approvedCount = reviews.filter((r) =>
    approvedReviews.includes(String(r.id))
  ).length;
  const averageRating = calculateAverageRating(propertyFilteredReviews);

  // Calculate property performance stats
  const propertyStats = (properties as Property[]).map((property) => {
    const propertyReviews = reviews.filter((r) => r.listingId === property.id);
    const approvedPropertyReviews = propertyReviews.filter((r) =>
      approvedReviews.includes(String(r.id))
    );
    const avgRating = calculateAverageRating(propertyReviews);

    return {
      ...property,
      totalReviews: propertyReviews.length,
      approvedReviews: approvedPropertyReviews.length,
      averageRating: avgRating,
      approvalRate:
        propertyReviews.length > 0
          ? (approvedPropertyReviews.length / propertyReviews.length) * 100
          : 0,
    };
  });

  // Get recent trends (last 30 days vs previous 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

  const recentReviews = reviews.filter(
    (r) => new Date(r.date) >= thirtyDaysAgo
  );
  const previousReviews = reviews.filter(
    (r) => new Date(r.date) >= sixtyDaysAgo && new Date(r.date) < thirtyDaysAgo
  );

  const recentAvgRating = calculateAverageRating(recentReviews);
  const previousAvgRating = calculateAverageRating(previousReviews);
  const ratingTrend = recentAvgRating - previousAvgRating;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0  bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg border-r border-gray-200 
          transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 transition-transform duration-300 ease-in-out
          h-screen overflow-y-auto lg:flex-shrink-0
        `}
      >
        <div className="p-4 lg:p-6">
          {/* Mobile Close Button */}
          <div className="flex items-center justify-between mb-6 lg:mb-8">
            <div className="flex items-center space-x-3">
              <div>
                <h1 className="text-lg lg:text-xl font-bold text-gray-900">
                  Flex Living
                </h1>
                <p className="text-xs text-gray-500">Property Dashboard</p>
              </div>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            <button
              onClick={() => {
                setViewMode("analytics");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-3 lg:px-4 py-2 lg:py-3 rounded-lg text-left transition-all duration-200 ${
                viewMode === "analytics"
                  ? "bg-teal-50 text-teal-700 border-teal-500 shadow-sm"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <span className="font-medium">Analytics</span>
            </button>

            <button
              onClick={() => {
                setViewMode("table");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-3 lg:px-4 py-2 lg:py-3 rounded-lg text-left transition-all duration-200 ${
                viewMode === "table" || viewMode === "cards"
                  ? "bg-teal-50 text-teal-700  border-teal-500 shadow-sm"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
              <span className="font-medium">Reviews</span>
              <span className="ml-auto bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                {totalReviews}
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto lg:ml-64">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100 mr-3"
                >
                  <svg
                    className="w-6 h-6"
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

                <div>
                  <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
                    {viewMode === "analytics"
                      ? "Analytics Overview"
                      : "Review Management"}
                  </h2>
                  <p className="text-gray-600 mt-1 text-sm lg:text-base">
                    {viewMode === "analytics"
                      ? "Property performance insights and trends"
                      : "Manage and approve customer reviews"}
                  </p>
                </div>
              </div>

              {/* Property Selector */}
              {(viewMode === "table" || viewMode === "cards") && (
                <div className="hidden sm:flex items-center space-x-4">
                  <select
                    value={selectedProperty}
                    onChange={(e) => setSelectedProperty(e.target.value)}
                    className="px-3 lg:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm text-black"
                  >
                    <option value="all">All Properties</option>
                    {(properties as Property[]).map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Mobile Property Selector */}
            {(viewMode === "table" || viewMode === "cards") && (
              <div className="sm:hidden mt-4">
                <select
                  value={selectedProperty}
                  onChange={(e) => setSelectedProperty(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm text-black"
                >
                  <option value="all">All Properties</option>
                  {(properties as Property[]).map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
              <div className="flex">
                <svg
                  className="w-5 h-5 text-red-400 mr-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <h3 className="text-red-800 font-medium">
                    Error Loading Data
                  </h3>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Analytics View */}
          {viewMode === "analytics" && (
            <div className="space-y-6 lg:space-y-8">
              {/* Property Performance Cards */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 lg:mb-6">
                  <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2 sm:mb-0">
                    Property Performance
                  </h2>
                  <div className="text-sm text-gray-500">
                    Updated {new Date().toLocaleDateString()}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                  {propertyStats.map((property) => (
                    <div
                      key={property.id}
                      className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 p-4 lg:p-6 group"
                    >
                      <div className="flex justify-between items-start mb-3 lg:mb-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-teal-700 transition-colors text-sm lg:text-base truncate">
                            {property.name}
                          </h3>
                          <p className="text-xs lg:text-sm text-gray-500 truncate">
                            {property.location}
                          </p>
                        </div>
                        <Link
                          href={`/property/${property.id}`}
                          className="text-teal-600 hover:text-teal-700 text-xs lg:text-sm font-medium flex items-center transition-colors flex-shrink-0 ml-2"
                        >
                          View
                          <svg
                            className="w-3 h-3 lg:w-4 lg:h-4 ml-1"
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
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-3 lg:gap-4 mb-3 lg:mb-4">
                        <div className="text-center p-2 lg:p-3 bg-gray-50 rounded-lg">
                          <div className="text-lg lg:text-2xl font-bold text-gray-900">
                            {property.totalReviews}
                          </div>
                          <div className="text-xs text-gray-500">Reviews</div>
                        </div>
                        <div className="text-center p-2 lg:p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-center">
                            <span className="text-lg lg:text-2xl font-bold text-gray-900">
                              {property.averageRating.toFixed(1)}
                            </span>
                            <span className="text-yellow-400 ml-1 text-sm lg:text-base">
                              ★
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">Rating</div>
                        </div>
                      </div>

                      <div className="space-y-2 lg:space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                property.approvalRate >= 80
                                  ? "bg-green-500"
                                  : property.approvalRate >= 60
                                  ? "bg-yellow-500"
                                  : "bg-red-500"
                              }`}
                            ></div>
                            <span className="text-xs lg:text-sm text-gray-600">
                              {property.approvalRate.toFixed(0)}% Approval Rate
                            </span>
                          </div>
                          <div className="text-xs lg:text-sm text-gray-500">
                            {property.approvedReviews}/{property.totalReviews}
                          </div>
                        </div>

                        <div className="bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${
                              property.approvalRate >= 80
                                ? "bg-green-500"
                                : property.approvalRate >= 60
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${property.approvalRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trends Chart */}
              <div className="bg-white rounded-lg shadow-sm p-4 lg:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 lg:mb-6">
                  <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2 sm:mb-0">
                    Rating Trends
                  </h2>
                  <div className="text-sm text-gray-500">Last 90 days</div>
                </div>
                <div className="overflow-x-auto">
                  <TrendsChart reviews={reviews} />
                </div>
              </div>

              {/* Enhanced Insights Cards */}
              <div>
                <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-4 lg:mb-6">
                  Key Insights
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 lg:p-6 border border-blue-200">
                    <div className="flex items-center mb-3">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 lg:w-6 lg:h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                          />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-blue-900 text-sm lg:text-base">
                        Rating Trend
                      </h3>
                    </div>
                    <p className="text-blue-800 text-xs lg:text-sm leading-relaxed">
                      {ratingTrend >= 0
                        ? `Ratings improved by ${ratingTrend.toFixed(
                            2
                          )} points this month`
                        : `Ratings declined by ${Math.abs(ratingTrend).toFixed(
                            2
                          )} points this month`}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 lg:p-6 border border-green-200">
                    <div className="flex items-center mb-3">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 lg:w-6 lg:h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-green-900 text-sm lg:text-base">
                        Approval Rate
                      </h3>
                    </div>
                    <p className="text-green-800 text-xs lg:text-sm leading-relaxed">
                      {((approvedCount / totalReviews) * 100).toFixed(1)}% of
                      reviews are approved for public display
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 lg:p-6 border border-purple-200 md:col-span-2 xl:col-span-1">
                    <div className="flex items-center mb-3">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 lg:w-6 lg:h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                          />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-purple-900 text-sm lg:text-base">
                        Top Property
                      </h3>
                    </div>
                    <p className="text-purple-800 text-xs lg:text-sm leading-relaxed">
                      {propertyStats.sort(
                        (a, b) => b.averageRating - a.averageRating
                      )[0]?.name || "No data"}{" "}
                      leads with{" "}
                      {propertyStats
                        .sort((a, b) => b.averageRating - a.averageRating)[0]
                        ?.averageRating.toFixed(1) || "N/A"}
                      ★
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reviews Management View */}
          {(viewMode === "table" || viewMode === "cards") && (
            <div className="space-y-4 lg:space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 lg:p-6">
                  <div className="flex items-center">
                    <div className="w-6 h-6 lg:w-8 lg:h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-2 lg:mr-3">
                      <svg
                        className="w-3 h-3 lg:w-5 lg:h-5 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="text-lg lg:text-2xl font-bold text-gray-900">
                        {totalReviews}
                      </div>
                      <div className="text-xs lg:text-sm text-gray-500">
                        Total Reviews
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 lg:p-6">
                  <div className="flex items-center">
                    <div className="w-6 h-6 lg:w-8 lg:h-8 bg-green-100 rounded-lg flex items-center justify-center mr-2 lg:mr-3">
                      <svg
                        className="w-3 h-3 lg:w-5 lg:h-5 text-green-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="text-lg lg:text-2xl font-bold text-green-600">
                        {approvedCount}
                      </div>
                      <div className="text-xs lg:text-sm text-gray-500">
                        Approved
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 lg:p-6">
                  <div className="flex items-center">
                    <div className="w-6 h-6 lg:w-8 lg:h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-2 lg:mr-3">
                      <svg
                        className="w-3 h-3 lg:w-5 lg:h-5 text-yellow-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-lg lg:text-2xl font-bold text-blue-600">
                        {averageRating.toFixed(1)}
                      </div>
                      <div className="text-xs lg:text-sm text-gray-500">
                        Avg Rating
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 lg:p-6">
                  <div className="flex items-center">
                    <div
                      className={`w-6 h-6 lg:w-8 lg:h-8 rounded-lg flex items-center justify-center mr-2 lg:mr-3 ${
                        ratingTrend >= 0 ? "bg-green-100" : "bg-red-100"
                      }`}
                    >
                      <svg
                        className={`w-3 h-3 lg:w-5 lg:h-5 ${
                          ratingTrend >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d={
                            ratingTrend >= 0
                              ? "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                              : "M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                          }
                        />
                      </svg>
                    </div>
                    <div>
                      <div
                        className={`text-lg lg:text-2xl font-bold ${
                          ratingTrend >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {ratingTrend >= 0 ? "+" : ""}
                        {ratingTrend.toFixed(2)}
                      </div>
                      <div className="text-xs lg:text-sm text-gray-500">
                        30-Day Trend
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 lg:p-6">
                <Filters
                  filters={filters}
                  onFiltersChange={setFilters}
                  reviews={reviews}
                />
              </div>

              {/* Results Summary and View Toggle */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="text-sm text-gray-600">
                  Showing{" "}
                  <span className="font-semibold text-gray-900">
                    {propertyFilteredReviews.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-gray-900">
                    {totalReviews}
                  </span>{" "}
                  reviews
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="text-sm text-gray-500">
                    {approvedCount} approved • {totalReviews - approvedCount}{" "}
                    pending
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">View:</span>
                    <button
                      onClick={() => setViewMode("table")}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        viewMode === "table"
                          ? "bg-teal-100 text-teal-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      List
                    </button>
                    <button
                      onClick={() => setViewMode("cards")}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        viewMode === "cards"
                          ? "bg-teal-100 text-teal-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Cards
                    </button>
                  </div>
                </div>
              </div>

              {/* Reviews List/Table */}
              {viewMode === "table" ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <ReviewTable
                      reviews={propertyFilteredReviews}
                      approvedReviews={approvedReviews}
                      onToggleApproval={handleToggleApproval}
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                  {propertyFilteredReviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      isApproved={approvedReviews.includes(String(review.id))}
                      onToggleApproval={handleToggleApproval}
                    />
                  ))}
                </div>
              )}

              {propertyFilteredReviews.length === 0 && !loading && (
                <div className="text-center py-12 lg:py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                  <svg
                    className="w-12 h-12 lg:w-16 lg:h-16 text-gray-300 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No reviews found
                  </h3>
                  <p className="text-gray-500 mb-4 text-sm lg:text-base">
                    Try adjusting your filters or check back later for new
                    reviews.
                  </p>
                  <button
                    onClick={() =>
                      setFilters({
                        dateRange: "all",
                        minRating: 1,
                        channel: "all",
                        category: "all",
                      })
                    }
                    className="text-teal-600 hover:text-teal-700 font-medium text-sm lg:text-base"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmationModal.isOpen && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full mx-4 border border-gray-200">
            <div className="p-4 lg:p-6">
              <div className="flex items-center mb-4">
                <div
                  className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center mr-3 ${
                    confirmationModal.action === "approve"
                      ? "bg-green-100 text-green-600"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {confirmationModal.action === "approve" ? (
                    <svg
                      className="w-4 h-4 lg:w-6 lg:h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4 lg:w-6 lg:h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  )}
                </div>
                <div>
                  <h3 className="text-base lg:text-lg font-semibold text-gray-900">
                    {confirmationModal.action === "approve"
                      ? "Approve Review"
                      : "Unapprove Review"}
                  </h3>
                  <p className="text-xs lg:text-sm text-gray-500">
                    {confirmationModal.action === "approve"
                      ? "This review will be visible on the public website"
                      : "This review will be hidden from the public website"}
                  </p>
                </div>
              </div>

              <div className="mb-4 lg:mb-6">
                <p className="text-xs lg:text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border-l-4 border-gray-300">
                  "
                  {confirmationModal.reviewText.length > 150
                    ? confirmationModal.reviewText.substring(0, 150) + "..."
                    : confirmationModal.reviewText}
                  "
                </p>
              </div>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() =>
                    setConfirmationModal({
                      isOpen: false,
                      reviewId: "",
                      action: "approve",
                      reviewText: "",
                    })
                  }
                  className="w-full sm:flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors text-sm lg:text-base"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmToggleApproval}
                  className={`w-full sm:flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors text-sm lg:text-base ${
                    confirmationModal.action === "approve"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {confirmationModal.action === "approve"
                    ? "Approve"
                    : "Unapprove"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
