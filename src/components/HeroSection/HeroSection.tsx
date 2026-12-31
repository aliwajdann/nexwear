import Link from "next/link";
import HeroArtworkMotion from "./HeroArtworkMotion";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  return (
    <section
      id="home-hero"
      className={styles.hero}
      aria-labelledby="home-hero-title"
    >
      <HeroArtworkMotion>
        <picture className={styles.photograph}>
          <source
            media="(max-width: 767px), (max-aspect-ratio: 1/1)"
            srcSet="/hero/adornment-portrait-640.webp 640w, /hero/adornment-portrait-941.webp 941w"
            sizes="(max-width: 1024px) and (max-aspect-ratio: 1/1) 100vw, min(100vw, calc((100svh - 3.05rem) * 0.563))"
            width={941}
            height={1672}
          />
          {/* The WebP variants are already sized and encoded for this art-directed picture. */}
          <img
            className={styles.image}
            src="/hero/adornment-landscape-1672.webp"
            srcSet="/hero/adornment-landscape-1200.webp 1200w, /hero/adornment-landscape-1672.webp 1672w"
            sizes="min(100vw, calc((100svh - 3.8rem) * 1.777))"
            width={1672}
            height={941}
            alt="Gold hoops, a garnet ring and pendant, a gold bangle, and stone studs arranged on ivory silk"
            loading="eager"
            fetchPriority="high"
          />
        </picture>
        <div className={styles.editorial}>
          <h1 id="home-hero-title" className={styles.title} aria-label="The Art of Adornment">
            <span className={styles.firstLine}><em>The</em>{" "}ART</span>{" "}
            <span className={styles.secondLine}><em>of</em>{" "}ADORNMENT</span>
          </h1>
          <Link href="/collections" className={styles.collectionLink}>
            Explore Collection
          </Link>
        </div>
      </HeroArtworkMotion>
    </section>
  );
}
