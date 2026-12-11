"use client";

import { useState } from "react";

interface MediaType {
  type: "image" | "video";
  url: string;
}
interface ColorVariant {
  colorCode: string;
  colorName: string;
  swatchImage?: string;
  images?: MediaType[];
}
interface VariantsType {
  sizes: string[];
  colors: ColorVariant[];
}
interface categoryType {
  slug: string;
  name: string;
}
interface Product {
  id: string;
  title: string;
  price: number;
  category: categoryType;
  originalPrice: number;
  description: string;
  media: MediaType[];
  variants: VariantsType;
  productCode: string;
  features: string[];
}
interface ProductDetailsProps {
  productdetails: Product;
}

export default function ProductDetails({ productdetails }: ProductDetailsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeContent, setActiveContent] = useState<React.ReactNode>(null);

  const infoButtons = [
    {
      label: "Returns",
      content: (
        <div>
          <h2 className="text-h4 mb-4">Return & Refund Policy</h2>
          <ul className="list-disc pl-5 space-y-3 text-small text-muted">
            <li>You can return the product within 7 days of receiving it.</li>
            <li>For change-of-mind returns, items must be unworn, in original packaging with any hygiene seal intact.</li>
            <li>If there’s a defect or issue, contact us via WhatsApp for resolution.</li>
            <li>Refunds are processed within 5–7 business days after approval.</li>
            <li>Customers pay return shipping for eligible change-of-mind returns. Zellm covers approved exchange shipping.</li>
            <li>Return shipping will be handled by us in case of damaged/wrong product.</li>
          </ul>
        </div>
      ),
    },
    {
      label: "Shipping Information",
      content: (
        <div>
          <h2 className="text-h4 mb-4">Shipping Information</h2>
          <ul className="list-disc pl-5 space-y-2 text-small text-muted">
            <li>We ship all over Pakistan via trusted courier services.</li>
            <li>COD delivery costs Rs.300 per order.</li>
            <li>Contact us on WhatsApp for manual bank transfer and free delivery after payment verification.</li>
            <li>You’ll receive a tracking number once your order is shipped.</li>
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div
      id="custom-product-details"
      className="pt-section px-gutter grid grid-cols-1 md:grid-cols-3 gap-8 text-body text-foreground"
    >
      {/* Description */}
      <div>
        <h3 className="text-h5 mb-4 border-b border-border pb-3 md:pb-4">Description</h3>
        <p className="text-small text-muted mb-2">Item code: {productdetails.productCode}</p>
        <p className="mb-4">{productdetails.description}</p>
        <ul className="space-y-1">
          {productdetails.features?.map((f, i) => (
            <li key={i} className="before:content-['·'] before:mr-1">
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* Shipping */}
      <div className="w-full">
        <h3 className="text-h5 mb-4 border-b border-border pb-3 md:pb-4">Shipping</h3>
        <div className="space-y-5 w-full">
          <div className="w-full space-y-3">
            <p className="font-medium mb-1.5">Courier delivery</p>
            <div className="flex w-[90%] justify-between items-center">
              <div>
                <p className="text-small text-muted">Standard</p>
                <p className="text-small text-muted">2-4 working days</p>
              </div>
              <p className="text-small text-brand underline">Free with My Velano</p>
            </div>
            <div className="flex w-[90%] justify-between items-center">
              <div>
                <p className="text-small text-muted mt-1">Express</p>
                <p className="text-small text-muted mt-1">1-2 working days</p>
              </div>
              <p className="text-small text-brand underline">PKR 200.00</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info Buttons */}
      <div className="space-y-2">
        {infoButtons.map((btn, i) => (
          <button
            key={i}
            onClick={() => {
              setActiveContent(btn.content);
              setIsOpen(true);
            }}
            className="w-full flex justify-between items-center text-left px-4 py-3 text-body bg-surface hover:bg-surface-secondary rounded transition"
          >
            <span>{btn.label}</span>
            <span>→</span>
          </button>
        ))}
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-foreground/50 z-50 transition-opacity duration-500 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div
        className={`fixed z-50 bg-surface rounded-t-xl md:rounded-none shadow-xl
                    w-full md:w-[400px] h-[60vh] md:h-full
                    bottom-0 md:top-0 md:right-0 flex flex-col
                    transform transition-transform duration-500
                    ${isOpen
            ? "translate-x-0 translate-y-0"
            : "translate-x-full md:translate-x-full translate-y-full md:translate-y-0"
          }`}
      >
        <div className="p-4 overflow-y-auto h-full">
          <button
            onClick={() => setIsOpen(false)}
            className="text-body text-foreground mb-4 underline"
          >
            Close
          </button>
          {activeContent}
        </div>
      </div>
    </div>
  );
}
