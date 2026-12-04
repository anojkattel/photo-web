import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import type { Book } from "../../UIModel/ui.books.model";
import BooksService from "../../services/books.services";

export default function BookDetailsPage() {
  const bookServices = useMemo(() => BooksService(), []);
  const { id } = useParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Book ID is missing.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    bookServices
      .getById(id)
      .then((result) => {
        if (!cancelled) setBook(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load book.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-50 p-8">
        <div className="mx-auto max-w-5xl animate-pulse rounded-3xl bg-white p-8">
          <div className="h-8 w-1/3 rounded bg-stone-200" />
          <div className="mt-6 h-64 rounded bg-stone-100" />
        </div>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="min-h-screen bg-stone-50 px-4 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-8">
          <p className="text-red-600">{error || "Book not found."}</p>
          <Link
            to="/books"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-700"
          >
            <ArrowLeft size={16} />
            Back to books
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10 text-stone-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/books"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-amber-700"
        >
          <ArrowLeft size={17} />
          Back to books
        </Link>

        <section className="grid gap-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8 md:grid-cols-[minmax(220px,340px)_1fr] md:gap-12">
          <div className="mx-auto w-full max-w-sm">
            <img
              src={book.imageUrl}
              alt={`Cover of ${book.title}`}
              className="aspect-[3/4] w-full rounded-2xl bg-stone-100 object-cover shadow-lg"
              onError={(event) => {
                event.currentTarget.src =
                  "https://placehold.co/400x600/f5f5f4/57534e?text=Book+Cover";
              }}
            />
          </div>

          <div className="flex flex-col">
            <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {book.category}
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{book.title}</h1>

            <p className="mt-2 text-lg text-stone-500">
              by <span className="font-medium text-stone-700">{book.author}</span>
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-stone-600">
              <span className="flex items-center gap-1.5 font-semibold text-amber-700">
                <Star size={16} fill="currentColor" />
                {book.rating.toFixed(1)} rating
              </span>
              <span>Published {book.publishedYear}</span>
            </div>

            <div className="my-6 border-t border-stone-200" />

            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
              About this book
            </h2>
            <p className="mt-3 leading-7 text-stone-700">{book.description}</p>

            <div className="mt-auto flex flex-wrap items-center gap-4 pt-8">
              <p className="text-3xl font-bold text-stone-900">${book.price.toFixed(2)}</p>
              <button
                type="button"
                className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-stone-900 transition hover:bg-amber-300"
                onClick={() => window.alert("Connect this button to your cart flow.")}
              >
                Add to cart
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
