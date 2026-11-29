'use client'
import Link from "next/link";

interface PromoCardProps {
  image: string;
  title: string;
  description: string;
  link: string;
}

const PromoCard = ({ image, title, description, link }: PromoCardProps) => {
  return (
    <div className="flex flex-col md:flex-row bg-surface rounded-sm overflow-hidden shadow-sm">
      {/* Image */}
      <div className="md:w-1/2">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover md:aspect-auto aspect-square"
        />
      </div>

      {/* Text Content */}
      <div className="flex flex-col justify-center gap-4 md:p-6 p-4 md:w-1/2">
        <span className="text-eyebrow uppercase text-muted font-medium">Promo</span>
        <h3 className="text-h5 md:text-h4">{title}</h3>
        <p className="text-small text-muted">{description}</p>
        <Link
          href={link}
          className="inline-flex items-center gap-2 text-small text-foreground font-medium hover:underline"
        >
          → Shop now
        </Link>
      </div>
    </div>
  );
};

export default function PromoGrid() {
  const promos = [
    {
      image: "https://images.unsplash.com/photo-1755004609214-c252674df1ca?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwzNXx8fGVufDB8fHx8fA%3D%3D",
      title: "Knickers 4 for 3, 7 for 5 & 10",
      description:
        "Add the min number of knickers, the least expensive ones will be free.",
      link: "/shop",
    },
    {
      image: "https://images.unsplash.com/photo-1754901350480-c0fdd1a427b4?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwzOXx8fGVufDB8fHx8fA%3D%3D",
      title: "Mix & Match 4 for 3",
      description:
        "Shop across to make the most of the 4 for 3 promotion.And here you go",
      link: "/shop",
    },
  ];

  return (
    <section
      className="
    flex gap-2 md:gap-6 pt-section px-gutter
    overflow-x-auto md:overflow-x-visible
    snap-x snap-mandatory md:snap-none
  "
    >
      {promos.map((promo, idx) => (
        <div key={idx} className="flex-none w-[80%] sm:w-[60%] md:flex-1 snap-start">
          <PromoCard {...promo} />
        </div>
      ))}
    </section>
  );
}