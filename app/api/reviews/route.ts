import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const { restaurantId, rating, comment } = (body ?? {}) as {
    restaurantId?: unknown;
    rating?: unknown;
    comment?: unknown;
  };

  // 1. Rating must be a whole number from 1 to 5.
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 },
    );
  }

  // 2. Comment must contain something other than whitespace.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "Comment is required." },
      { status: 400 },
    );
  }

  // 3. Restaurant must actually exist. This is a database lookup, not a guess.
  if (
    typeof restaurantId !== "number" ||
    !Number.isInteger(restaurantId) ||
    restaurantId < 1
  ) {
    return NextResponse.json(
      { error: "That restaurant does not exist." },
      { status: 400 },
    );
  }

  const sql = getSql();

  const restaurants = await sql.query(
    "SELECT id FROM restaurants WHERE id = $1",
    [restaurantId],
  );

  if (restaurants.length === 0) {
    return NextResponse.json(
      { error: "That restaurant does not exist." },
      { status: 400 },
    );
  }

  const inserted = await sql.query(
    `INSERT INTO reviews (restaurant_id, rating, comment)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [restaurantId, rating, comment.trim()],
  );

  return NextResponse.json(
    { success: true, reviewId: inserted[0].id },
    { status: 201 },
  );
}
