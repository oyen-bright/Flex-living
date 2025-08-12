import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';

// In-memory storage for approved review IDs (ephemeral in serverless)
// In production, this should be replaced with a database
let approvedReviewIds = new Set<string>();

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { id, approve } = body;
    
    if (!id) {
      const errorResponse: ApiResponse<null> = {
        status: "error",
        message: "Review ID is required"
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    if (typeof approve !== 'boolean') {
      const errorResponse: ApiResponse<null> = {
        status: "error",
        message: "approve field must be a boolean"
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Update the in-memory set
    if (approve) {
      approvedReviewIds.add(String(id));
    } else {
      approvedReviewIds.delete(String(id));
    }

    const response: ApiResponse<string[]> = {
      status: "success",
      data: Array.from(approvedReviewIds),
      message: `Review ${approve ? 'approved' : 'unapproved'} successfully. Note: This approval is ephemeral in serverless environments.`
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Approval API Route Error:', error);
    
    const errorResponse: ApiResponse<null> = {
      status: "error",
      message: "Failed to update review approval status",
      details: process.env.NODE_ENV === 'development' ? error : undefined
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  try {
    const response: ApiResponse<string[]> = {
      status: "success",
      data: Array.from(approvedReviewIds)
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Get Approvals API Route Error:', error);
    
    const errorResponse: ApiResponse<null> = {
      status: "error",
      message: "Failed to fetch approved reviews"
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
