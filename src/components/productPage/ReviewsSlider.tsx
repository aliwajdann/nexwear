"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Review {
  id: string;
  name: string;
  text: string;
  rating: number;
  createdAt?: any;
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < Math.round(value) ? "text-champagne fill-champagne" : "text-muted/40"}
        />
      ))}
    </div>
  );
}

export default function ReviewSlider({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // fetch reviews from Firestore
  useEffect(() => {
    const q = query(
      collection(db, "products", productId, "reviews"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      const revs = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Review[];
      setReviews(revs);
    });
    return () => unsub();
  }, [productId]);

  const count = reviews.length;
  const safeIndex = Math.min(currentIndex, Math.max(count - 1, 0));
  const average = count
    ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count
    : 0;

  const next = () => setCurrentIndex((i) => (i + 1) % count);
  const prev = () => setCurrentIndex((i) => (i - 1 + count) % count);

  // auto-advance every 4s (paused on hover/focus, skipped for reduced motion)
  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(
      () => setCurrentIndex((i) => (i + 1) % count),
      4000
    );
    return () => clearInterval(interval);
  }, [count, paused]);

  if (count === 0) {
    return (
      <div id="reviewsSlider" className="pt-section scroll-mt-(--header-height)">
        <p className="px-gutter text-center text-small text-muted">
          No reviews yet. Be the first!
        </p>
      </div>
    );
  }

  return (
    <section
      id="reviewsSlider"
      aria-label="Customer reviews"
      className="pt-section scroll-mt-(--header-height)"
    >
      <div className="mx-gutter border-t border-border pt-section">
        {/* Header: title + average rating */}
        <div className="flex flex-col items-center gap-2 text-center mb-heading">
          <p className="text-eyebrow uppercase text-brand">Customer reviews</p>
          <h2 className="text-h3">What our customers say</h2>
          <div className="flex items-center gap-2 text-small text-muted">
            <Stars value={average} />
            <span>
              {average.toFixed(1)} · {count} {count === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>

        {/* Slides */}
        <div
          className="overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {reviews.map((rev) => (
              <div key={rev.id} className="w-full flex-none">
                <figure className="max-w-3xl mx-auto text-center">
                  <div className="flex justify-center mb-5">
                    <Stars value={rev.rating || 0} size={15} />
                  </div>

                  <blockquote className="text-lead md:text-h4 font-light leading-relaxed mb-6">
                    “{rev.text}”
                  </blockquote>

                  <figcaption className="flex items-center justify-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid place-items-center w-9 h-9 rounded-full bg-surface-secondary text-small font-medium"
                    >
                      {(rev.name || "A").charAt(0).toUpperCase()}
                    </span>
                    <span className="text-small font-medium">
                      {rev.name || "Anonymous"}
                    </span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        {count > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6 md:mt-8">
            <button
              onClick={prev}
              aria-label="Previous review"
              className="grid place-items-center w-9 h-9 rounded-full border border-border text-muted hover:text-foreground hover:border-foreground transition-colors"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex items-center gap-2">
              {reviews.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  aria-label={`Go to review ${i + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${i === safeIndex ? "w-6 bg-brand" : "w-2 bg-muted/40 hover:bg-muted"
                    }`}
                />
              ))}
            </div>

            <button
              onClick={next}
              aria-label="Next review"
              className="grid place-items-center w-9 h-9 rounded-full border border-border text-muted hover:text-foreground hover:border-foreground transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}