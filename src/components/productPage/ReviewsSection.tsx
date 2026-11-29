"use client";

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Star } from "lucide-react";

const fieldClass =
  "w-full px-4 py-3 border border-border bg-surface text-body rounded-sm placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-champagne focus:border-transparent";

const labelClass = "block mb-1.5 text-small font-medium";

const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function Reviews({ productId }: { productId: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [formError, setFormError] = useState("");

  const shownRating = hover || rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || rating === 0) {
      setFormError("Please choose a rating and write your review.");
      return;
    }

    setFormError("");
    setStatus("sending");

    try {
      await addDoc(collection(db, "products", productId, "reviews"), {
        name: name.trim(),
        email: email.trim(),
        text: text.trim(),
        rating,
        imageUrl: "",
        createdAt: serverTimestamp(),
      });

      setName("");
      setEmail("");
      setText("");
      setRating(0);
      setStatus("success");
    } catch (err) {
      console.error("❌ Failed to submit review:", err);
      setStatus("error");
    }
  };

  return (
    <section aria-label="Write a review" className="pt-section px-gutter">
      {/* Header */}
      <div className="flex flex-col items-center gap-2 text-center mb-heading">
        <p className="text-eyebrow uppercase text-brand">Share your thoughts</p>
        <h2 className="text-h3">Write a review</h2>
      </div>

      <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-4">
        {/* Rating */}
        <div className="flex flex-col items-center gap-2">
          <div
            role="radiogroup"
            aria-label="Rating"
            className="flex gap-1"
            onMouseLeave={() => setHover(0)}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                className="p-0.5 transition-transform hover:scale-110"
              >
                <Star
                  size={28}
                  className={
                    star <= shownRating
                      ? "text-champagne fill-champagne"
                      : "text-muted/40"
                  }
                />
              </button>
            ))}
          </div>
          <p className="h-5 text-small text-muted">{ratingLabels[shownRating]}</p>
        </div>

        {/* Name + email */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="review-name" className={labelClass}>Name</label>
            <input
              id="review-name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
              required
            />
          </div>
          <div>
            <label htmlFor="review-email" className={labelClass}>
              Email <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="review-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        {/* Review text */}
        <div>
          <label htmlFor="review-text" className={labelClass}>Your review</label>
          <textarea
            id="review-text"
            rows={4}
            placeholder="What did you like? How was the fit and quality?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={`${fieldClass} resize-y`}
            required
          />
        </div>

        {/* Messages */}
        {formError && (
          <p role="alert" className="text-small text-brand">{formError}</p>
        )}
        {status === "error" && (
          <p role="alert" className="text-small text-brand">
            Something went wrong. Please try again.
          </p>
        )}
        {status === "success" && (
          <p role="status" className="text-small text-foreground">
            Thank you! Your review has been posted.
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full md:w-auto px-8 py-3 bg-brand text-inverse text-small font-medium rounded-sm hover:bg-brand-hover transition-colors disabled:opacity-50"
        >
          {status === "sending" ? "Submitting..." : "Submit review"}
        </button>
      </form>
    </section>
  );
}