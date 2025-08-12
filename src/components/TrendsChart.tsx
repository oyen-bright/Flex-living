"use client";

import { Review } from "@/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format, parseISO, startOfMonth } from "date-fns";

interface TrendsChartProps {
  reviews: Review[];
  selectedListingId?: string;
}

export default function TrendsChart({
  reviews,
  selectedListingId,
}: TrendsChartProps) {
  // Filter reviews by listing if specified
  const filteredReviews = selectedListingId
    ? reviews.filter((review) => review.listingId === selectedListingId)
    : reviews;

  // Group reviews by month and calculate average rating
  const monthlyData = filteredReviews.reduce((acc, review) => {
    if (review.rating === null) return acc;

    try {
      const date = parseISO(review.date);
      const monthKey = format(startOfMonth(date), "yyyy-MM");
      const monthLabel = format(startOfMonth(date), "MMM yyyy");

      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthLabel,
          ratings: [],
          count: 0,
        };
      }

      acc[monthKey].ratings.push(review.rating);
      acc[monthKey].count++;

      return acc;
    } catch {
      return acc;
    }
  }, {} as Record<string, { month: string; ratings: number[]; count: number }>);

  // Convert to chart data with average ratings
  const chartData = Object.entries(monthlyData)
    .map(([key, data]) => ({
      month: data.month,
      avgRating:
        data.ratings.reduce((sum, rating) => sum + rating, 0) /
        data.ratings.length,
      count: data.count,
      sortKey: key,
    }))
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .slice(-12); // Show last 12 months

  if (chartData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Rating Trends
        </h3>
        <div className="text-center py-8 text-gray-500">
          No rating data available for chart
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-sm">
          <p className="font-medium">{label}</p>
          <p className="text-blue-600">
            Avg Rating: {data.avgRating.toFixed(1)}/5
          </p>
          <p className="text-gray-600">Reviews: {data.count}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-4">
        {selectedListingId && (
          <span className="text-sm text-gray-500">
            Filtered by Property ID: {selectedListingId}
          </span>
        )}
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="month" fontSize={12} tick={{ fill: "#6B7280" }} />
            <YAxis domain={[1, 5]} fontSize={12} tick={{ fill: "#6B7280" }} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="avgRating"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#1D4ED8" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 text-center text-sm text-gray-500">
        Average rating over the last {chartData.length} months
      </div>
    </div>
  );
}
