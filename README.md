# Flex Living - Reviews Dashboard

A comprehensive Next.js application for managing property reviews from multiple channels including Hostaway, Google Places, Booking.com, and VRBO. Built with TypeScript, Tailwind CSS, and modern React patterns.

## 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts for data visualization
- **Date Handling**: date-fns
- **Deployment**: Vercel-ready

## 📋 Features

### 🏠 Manager Dashboard (/)

- Fetches and displays reviews from multiple channels
- Advanced filtering by date range, rating, channel, and category
- Sortable table and card views
- Interactive approval system with localStorage persistence
- Real-time trends chart showing average ratings over time
- Comprehensive review statistics

### 🏢 Property Detail Pages (/property/[id])

- Property-specific view with hero images and amenities
- Shows only approved guest reviews
- Detailed property information and metadata
- Guest review management interface

### 🔌 API Routes

- **GET /api/reviews/hostaway**: Normalized review data with Hostaway sandbox fallback
- **GET /api/google-reviews**: Google Places review integration
- **POST /api/reviews/approve**: Review approval management

## 🔧 Installation & Setup

### Prerequisites

- Node.js 18+ and npm
- Optional: Hostaway account for live data
- Optional: Google Cloud account with Places API enabled

### Local Development

1. **Clone and Install**

   ```bash
   git clone <repository-url>
   cd flex-living
   npm install
   ```

2. **Environment Configuration**

   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` with your API credentials:

   ```env
   # Optional: Hostaway Integration
   HOSTAWAY_ACCOUNT_ID=your_account_id
   HOSTAWAY_API_KEY=your_api_key

   # Optional: Google Places Integration
   GOOGLE_API_KEY=your_google_api_key
   ```

3. **Start Development Server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🌐 API Integration

### Hostaway Reviews

The `/api/reviews/hostaway` endpoint intelligently handles review data:

- **With Credentials**: Attempts to fetch from Hostaway sandbox API
- **Without Credentials**: Falls back to comprehensive mock data
- **Empty Response**: Automatically switches to mock data with logging

**Mock Data**: Located in `/src/data/mockReviews.json` with 10+ realistic reviews across multiple properties and channels.

### Google Places Reviews

The `/api/google-reviews` endpoint requires a valid Place ID:

```bash
curl "http://localhost:3000/api/google-reviews?placeId=ChIJN1t_tDeuEmsRUsoyG83frY4"
```

**Getting a Google Place ID**:

1. Visit [Google Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id)
2. Search for your property location
3. Copy the Place ID

**Enabling Google Places API**:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create/select a project
3. Enable "Places API"
4. Create credentials (API Key)
5. Add the API key to your `.env.local`

## 📊 Review Approval System

### Current Implementation

- **Client Storage**: Approved review IDs stored in `localStorage`
- **Server Acknowledgment**: POST requests to `/api/reviews/approve` for logging
- **Limitation**: Server-side approvals are ephemeral in serverless environments

### Property Page Behavior

The property detail pages (`/property/[id]`) only display reviews that are:

1. Associated with the specific property
2. Marked as approved in client-side storage

## 🧪 API Testing

### Test Hostaway Endpoint

```bash
# Basic review fetch
curl "http://localhost:3000/api/reviews/hostaway" | jq

# Expected response
{
  "status": "success",
  "data": [
    {
      "id": "htw-001",
      "listingId": "70985",
      "listingName": "Modern Loft in Downtown District",
      "type": "guest-to-host",
      "rating": 5,
      "categories": { "cleanliness": 5, "communication": 5 },
      "channel": "Hostaway",
      "date": "2024-10-15",
      "guestName": "Sarah Johnson",
      "publicReview": "Absolutely amazing stay!...",
      "approved": false
    }
  ]
}
```

### Test Google Reviews Endpoint

```bash
# With valid Place ID
curl "http://localhost:3000/api/google-reviews?placeId=ChIJN1t_tDeuEmsRUsoyG83frY4"

# Missing Place ID (should return 400)
curl "http://localhost:3000/api/google-reviews"

# Expected error response
{
  "status": "error",
  "message": "placeId parameter is required",
  "details": "Please provide a valid Google Places place_id parameter"
}
```

### Test Approval Endpoint

```bash
# Approve a review
curl -X POST "http://localhost:3000/api/reviews/approve" \
  -H "Content-Type: application/json" \
  -d '{"id": "htw-001", "approve": true}'

# Unapprove a review
curl -X POST "http://localhost:3000/api/reviews/approve" \
  -H "Content-Type: application/json" \
  -d '{"id": "htw-001", "approve": false}'

# Get current approvals
curl "http://localhost:3000/api/reviews/approve"
```

## 📋 Usage Guide

### Managing Reviews

1. **Dashboard View**: Access all reviews at `/`
2. **Filter Reviews**: Use date range, rating, channel, and category filters
3. **Approve Reviews**: Toggle approval status in table or card view
4. **Sort Reviews**: Click column headers for date/rating sorting
5. **View Trends**: Monitor average ratings over time

### Property Management

1. **Property Detail**: Visit `/property/{listingId}` for property-specific views
2. **Approved Reviews**: Only approved reviews display on property pages
3. **Review Management**: Use dashboard to approve/unapprove property reviews

### Browser Storage

- **localStorage Dependency**: Approval state tied to browser/device
- **No Cross-Device Sync**: Approvals don't sync across different browsers
- **Data Persistence**: localStorage data can be cleared by user
