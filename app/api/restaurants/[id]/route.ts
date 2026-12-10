import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

function toIso(value: string | Date) {
  return new Date(value).toISOString();
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  const sql = getSql();

  const restaurants = await sql.query(
    "SELECT id, name, cuisine, area FROM restaurants WHERE id = $1",
    [restaurantId],
  );

  if (restaurants.length === 0) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  const restaurant = restaurants[0];

  const stats = await sql.query(
    `SELECT
       COUNT(*)::int AS total_reviews,
       ROUND(AVG(rating)::numeric, 1) AS average_rating
     FROM reviews
     WHERE restaurant_id = $1`,
    [restaurantId],
  );

  const rows = (await sql.query(
    `SELECT id, rating, comment, created_at
     FROM reviews
     WHERE restaurant_id = $1
     ORDER BY created_at DESC, id DESC`,
    [restaurantId],
  )) as Array<{
    id: number;
    rating: number;
    comment: string;
    created_at: string | Date;
  }>;

  const mapped = rows.map((row) => ({
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: toIso(row.created_at),
  }));

  const averageRating =
    stats[0].average_rating === null ? null : Number(stats[0].average_rating);

  // When there is nothing yet: null average, 0 count, no latest review, no list.
  // That lets the page tell the difference between "no reviews" and "0 stars".
  return NextResponse.json({
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews: stats[0].total_reviews,
    latestReview: mapped.length > 0 ? mapped[0] : null,
    reviews: mapped.slice(1),
  });
}
