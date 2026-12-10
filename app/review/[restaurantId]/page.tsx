"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-9 w-9"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.79L12 16.78l-5.2 2.73.99-5.79-4.21-4.1 5.82-.85L12 3.5z" />
    </svg>
  );
}

export default function ReviewPage() {
  const params = useParams<{ restaurantId: string }>();
  const router = useRouter();
  const restaurantId = String(params.restaurantId);

  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/restaurants/${restaurantId}`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load restaurant.");
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRestaurantName(data.name);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load this restaurant.");
      });

    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  const canSubmit =
    rating !== null && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // Show exactly what the backend said. Do not invent a message.
        setError(data.error ?? "Something went wrong.");
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-14 sm:py-20">
      <Link
        href={`/restaurant/${restaurantId}`}
        className="text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
      >
        Back
      </Link>

      <header className="mt-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">
          Write a review
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
          {restaurantName ?? "Loading\u2026"}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mt-12">
        <fieldset>
          <legend className="text-sm text-muted">Your rating</legend>
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => {
              const selected = rating !== null && value <= rating;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  aria-pressed={rating === value}
                  className={`rounded-md p-1 transition-colors ${
                    selected ? "text-accent" : "text-line hover:text-muted"
                  }`}
                >
                  <Star filled={selected} />
                </button>
              );
            })}
          </div>
          <p className="mt-2 h-5 text-sm text-muted">
            {rating === null ? "Pick a rating to begin." : `${rating} of 5`}
          </p>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="comment" className="text-sm text-muted">
            Your comment
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={5}
            placeholder="What should the next person know?"
            className="mt-3 w-full resize-none rounded-lg border border-line bg-white p-4 text-base leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-8 w-full rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          {submitting ? "Submitting\u2026" : "Submit review"}
        </button>
      </form>
    </main>
  );
}
