import { NextRequest, NextResponse } from 'next/server';

// In-memory storage for approved reviews
// In production, this would be stored in a database
let approvedReviews: Set<number> = new Set();

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      approvedReviews: Array.from(approvedReviews)
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch approved reviews' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reviewId, approved } = body;

    if (typeof reviewId !== 'number') {
      return NextResponse.json(
        { success: false, error: 'Invalid review ID' },
        { status: 400 }
      );
    }

    if (approved) {
      approvedReviews.add(reviewId);
    } else {
      approvedReviews.delete(reviewId);
    }

    return NextResponse.json({
      success: true,
      reviewId,
      approved,
      totalApproved: approvedReviews.size
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to update review approval' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { reviewIds } = body;

    if (!Array.isArray(reviewIds)) {
      return NextResponse.json(
        { success: false, error: 'Invalid review IDs' },
        { status: 400 }
      );
    }

    // Bulk update
    approvedReviews = new Set(reviewIds);

    return NextResponse.json({
      success: true,
      totalApproved: approvedReviews.size
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to bulk update approvals' },
      { status: 500 }
    );
  }
}