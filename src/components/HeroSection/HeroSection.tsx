import Link from "next/link";
import { CircleArrowRight } from "lucide-react";
import HeroArtworkMotion from "./HeroArtworkMotion";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  return (
    <section
      id="home-hero"
      className={styles.hero}
      aria-labelledby="home-hero-title"
      aria-roledescription="carousel"
    >
      <HeroArtworkMotion>
        <svg
          className={styles.wordmark}
          viewBox="0 0 300 87"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <text x="0" y="87" textLength="300" lengthAdjust="spacingAndGlyphs">ZELLM</text>
        </svg>

        <h1 id="home-hero-title" className={styles.title} aria-label="Modern Heirlooms">
          <span className={styles.modern}>Modern</span>
          <span className={styles.heirlooms}>
            Heirlooms
            <svg viewBox="0 0 340 47" aria-hidden="true">
              <path d="M3 38C84 10 230 -7 313 4Q353 10 328 21L296 25L319 15C236 5 98 20 9 47Q-4 46 3 38Z" />
            </svg>
          </span>
        </h1>
        <p className={styles.note}>Made for you.</p>

        <div className={styles.drop}>
          <h2>The Drop</h2>
          <p>Sculptural chains and pendants<br />for everyday wear.</p>
        </div>
        <Link href="/collections/jewellery/necklaces" className={styles.collectionLink}>
          Shop the edit
          <CircleArrowRight strokeWidth={1} aria-hidden="true" />
        </Link>
      </HeroArtworkMotion>
    </section>
  );
}
