'use client'
import Link from "next/link";

interface ServiceCardProps {
  image: string;
  title: string;
  link: string;
}

const ServiceCard = ({ image, title, link }: ServiceCardProps) => {
  return (
    <Link
      href={link}
      className="relative group rounded-sm overflow-hidden shadow-md"
    >
      {/* Overlay text */}
      <div className="absolute bottom-3 left-3 text-small text-inverse font-medium drop-shadow-md">
        {title}
      </div>
    </Link>
  );
};

export default function ServicesSection() {
  const services = [
    {
      image: "",
      title: "",
      link: "/loyalty",
    },
    {
      image: "",
      title: "",
      link: "/find-size",
    },
  ];

  return (
    <section className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pt-section px-gutter">
      {/* Left side text */}
      <div className="md:w-1/3 w-full">
        <h2 className="text-h3 text-center md:text-left">
          Discover our <span className="text-brand">services.</span>
        </h2>
      </div>

      {/* Right side cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:w-2/3 w-full">
        {services.map((service, idx) => (
          <ServiceCard key={idx} {...service} />
        ))}
      </div>
    </section>
  );
}