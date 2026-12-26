import HeroArtworkMotion from "./HeroArtworkMotion";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  return (
    <section id="home-hero" className={styles.hero} aria-label="The Zellm signature clasp">
      <HeroArtworkMotion>
        <div className={styles.artwork}>
          <picture>
            <source
              media="(max-aspect-ratio: 1/1)"
              srcSet="/hero/signature-z-portrait-640.webp 640w, /hero/signature-z-portrait-992.webp 992w"
              sizes="max(100vw, 63svh)"
              width={992}
              height={1586}
            />
            {/* The WebP files are pre-sized and compressed for browser art direction. */}
            <img
              className={styles.image}
              src="/hero/signature-z-landscape-1774.webp"
              srcSet="/hero/signature-z-landscape-1200.webp 1200w, /hero/signature-z-landscape-1774.webp 1774w"
              sizes="max(100vw, calc((100svh - 1.8rem) * 2))"
              width={1774}
              height={887}
              alt="A diamond-set gold Zellm Z clasp between strands of pearls"
              loading="eager"
              fetchPriority="high"
            />
          </picture>

          {/* Each mask is traced in the coordinates of its matching photograph. */}
          <svg className={styles.reflectionMasks} width="0" height="0" aria-hidden="true">
            <defs>
              <clipPath id="signature-z-landscape" clipPathUnits="objectBoundingBox">
                <path
                  transform="scale(0.000563698 0.001127396)"
                  d="M733 346 C699 312 716 268 749 245 C816 203 906 246 974 240
                     C1008 239 1037 232 1057 219 C1066 214 1068 221 1062 232
                     C1030 300 964 357 910 409 C877 440 848 483 833 519
                     C883 516 941 548 985 542 C1019 537 1047 508 1027 473
                     C1056 478 1076 526 1046 564 C1007 611 950 590 898 577
                     C822 553 757 550 697 581 C692 584 688 581 691 576
                     C736 513 786 464 831 417 C869 377 914 329 933 287
                     C864 282 800 269 760 299 C739 313 734 334 733 346 Z"
                />
              </clipPath>
              <clipPath id="signature-z-portrait" clipPathUnits="objectBoundingBox">
                <path
                  transform="scale(0.001008065 0.000630517)"
                  d="M351 763 C319 746 313 701 348 669 C397 625 458 646 523 651
                     C586 658 635 648 666 627 C678 620 685 628 675 644
                     C640 721 577 783 515 845 C483 878 454 917 446 942
                     C493 939 549 972 592 967 C631 963 676 936 647 897
                     C675 904 690 945 669 978 C635 1028 576 1022 525 1008
                     C460 990 393 973 338 1001 L301 1006
                     C330 953 385 893 432 845 C478 797 527 747 548 704
                     C493 698 430 677 381 706 C358 719 348 742 351 763 Z"
                />
              </clipPath>
            </defs>
          </svg>
          <div className={styles.reflection} aria-hidden="true" />
        </div>
      </HeroArtworkMotion>
    </section>
  );
}
