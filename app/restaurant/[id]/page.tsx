import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type Restaurant = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

async function getRestaurant(id: string): Promise<Restaurant | null> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");

  const response = await fetch(`${protocol}://${host}/api/restaurants/${id}`, {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Restaurant request failed with status ${response.status}`);
  }

  return response.json();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const restaurant = await getRestaurant(id);

  if (!restaurant) {
    notFound();
  }

  const hasReviews = restaurant.totalReviews > 0;

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-14 sm:py-20">
      <Link
        href="/"
        className="text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
      >
        Zomato Lite
      </Link>

      <header className="mt-8">
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
          {restaurant.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {restaurant.cuisine} &middot; {restaurant.area}
        </p>
      </header>

      <section className="mt-14" aria-label="Average rating">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">
          Average rating
        </p>
        <div className="mt-3 flex items-end gap-4">
          <span className="text-7xl font-medium leading-none tracking-tight sm:text-8xl">
            {restaurant.averageRating === null
              ? "\u2014"
              : restaurant.averageRating}
          </span>
          <span className="pb-2 text-sm text-muted">
            {restaurant.totalReviews}{" "}
            {restaurant.totalReviews === 1 ? "review" : "reviews"}
          </span>
        </div>
      </section>

      {hasReviews ? (
        <>
          {restaurant.latestReview ? (
            <section className="mt-14" aria-label="Latest review">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">
                Latest review
              </p>
              <article className="mt-4 rounded-lg border border-line border-l-2 border-l-accent bg-white p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-accent">
                    {restaurant.latestReview.rating} / 5
                  </span>
                  <time
                    dateTime={restaurant.latestReview.createdAt}
                    className="text-xs text-muted"
                  >
                    {formatDate(restaurant.latestReview.createdAt)}
                  </time>
                </div>
                <p className="mt-3 text-base leading-relaxed">
                  {restaurant.latestReview.comment}
                </p>
              </article>
            </section>
          ) : null}

          {restaurant.reviews.length > 0 ? (
            <section className="mt-12" aria-label="Older reviews">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">
                Earlier reviews
              </p>
              <ul className="mt-2 divide-y divide-line">
                {restaurant.reviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-medium">
                        {review.rating} / 5
                      </span>
                      <time
                        dateTime={review.createdAt}
                        className="text-xs text-muted"
                      >
                        {formatDate(review.createdAt)}
                      </time>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink/80">
                      {review.comment}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <section className="mt-14" aria-label="No reviews yet">
          <div className="rounded-lg border border-dashed border-line p-8">
            <p className="text-base leading-relaxed">
              No reviews yet. Be the first to say something worth reading.
            </p>
          </div>
        </section>
      )}

      <div className="mt-14">
        <Link
          href={`/review/${id}`}
          className="inline-block rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
