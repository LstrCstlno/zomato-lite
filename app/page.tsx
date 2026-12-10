import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        Zomato Lite
      </p>

      <h1 className="mt-4 text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
        One restaurant.
        <br />
        Honest reviews.
      </h1>

      <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
        The app is alive. Below are the only two screens it has.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/restaurant/1"
          className="rounded-lg bg-ink px-5 py-3 text-center text-sm font-medium text-paper transition-opacity hover:opacity-85"
        >
          See Ludhiana Burrito
        </Link>
        <Link
          href="/review/1"
          className="rounded-lg border border-line px-5 py-3 text-center text-sm font-medium text-ink transition-colors hover:border-ink"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
