"use client";

import { FilterState, Review } from "@/types";
import { getUniqueChannels, getUniqueCategories } from "@/utils/reviewUtils";

interface FiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  reviews: Review[];
}

export default function Filters({
  filters,
  onFiltersChange,
  reviews,
}: FiltersProps) {
  const channels = getUniqueChannels(reviews);
  const categories = getUniqueCategories(reviews);

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* Date Range Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Time:</label>
          <select
            value={filters.dateRange}
            onChange={(e) => handleFilterChange("dateRange", e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm text-black"
          >
            <option value="all">All Time</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>
        </div>

        {/* Rating Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Rating:</label>
          <select
            value={filters.minRating}
            onChange={(e) =>
              handleFilterChange("minRating", Number(e.target.value))
            }
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm text-black"
          >
            <option value={1}>🌟</option>
            <option value={2}>🌟🌟</option>
            <option value={3}>🌟🌟🌟</option>
            <option value={4}>🌟🌟🌟🌟</option>
            <option value={5}>🌟🌟🌟🌟🌟</option>
          </select>
        </div>

        {/* Channel Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Channel:</label>
          <select
            value={filters.channel}
            onChange={(e) => handleFilterChange("channel", e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm text-black"
          >
            <option value="all">All Channels</option>
            {channels.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Category:</label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange("category", e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm text-black"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters Button */}
        <button
          onClick={() =>
            onFiltersChange({
              dateRange: "all",
              minRating: 1,
              channel: "all",
              category: "all",
            })
          }
          className="px-4 py-2 text-sm text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors font-medium"
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
