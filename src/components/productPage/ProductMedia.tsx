'use client';
import { useState, useEffect } from 'react';

import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';

interface MediaType {
  type: 'image' | 'video';
  url: string;
}

const loadSwiper = async () => {
  const { Swiper, SwiperSlide } = await import('swiper/react');
  const { Pagination } = await import('swiper/modules');
  return { Swiper, SwiperSlide, Pagination };
};

export default function ProductMedia({ media, imageUrl, selection }: { media: MediaType[]; imageUrl?: string; selection: readonly unknown[] }) {
  const [slider, setSlider] = useState<SwiperInstance | null>(null);
  const index = media.findIndex(item => item.url === imageUrl);
  const desktopMedia = index > 0 ? [media[index], ...media.filter((_, i) => i !== index)] : media;
  useEffect(() => {
    if (slider && !slider.destroyed) slider.slideTo(Math.max(index, 0), 0);
  }, [slider, index, selection]);

  const [swiperModules, setSwiperModules] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initSwiper = async () => {
      try {
        const modules = await loadSwiper();
        setSwiperModules(modules);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load Swiper:', error);
        setIsLoading(false);
      }
    };
    initSwiper();
  }, []);

  if (!media?.length || isLoading || !swiperModules) {
    return <div aria-busy={isLoading} className="w-full aspect-[4/5] bg-surface-secondary animate-pulse rounded-lg" />;
  }

  const { Swiper, SwiperSlide, Pagination } = swiperModules;

  return (
    <div className="w-full max-w-6xl mx-auto pl-gutter md:pl-0 [--swiper-theme-color:var(--color-brand)]">
      {/* Desktop Grid */}
      <div className="hidden md:grid grid-cols-2">
        {desktopMedia.map((item, index) => (
          <div key={index} className="w-full aspect-[4/5] overflow-hidden">
            {item.type === 'video' ? (
              <video src={item.url} controls muted className="w-full h-full object-cover" />
            ) : (
              <img
                src={item.url}
                alt={`Product ${index + 1}`}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        ))}
      </div>

      {/* Mobile Slider */}
      <div className="md:hidden relative">
        <Swiper
          onSwiper={setSlider}
          initialSlide={Math.max(index, 0)}
          slidesPerView={1.1} // main slide + peek of next
          spaceBetween={8}
          pagination={{
            clickable: true,
            el: '.product-page-custom-pagination',
          }}
          modules={[Pagination]}
          className="w-full h-full"
        >
          {media.map((item, index) => (
            <SwiperSlide key={index}>
              <div className="w-full aspect-[4/5] overflow-hidden rounded-sm">
                {item.type === 'video' ? (
                  <video src={item.url} controls muted className="w-full h-full object-cover" />
                ) : (
                  <img
                    src={item.url}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Custom pagination at bottom-left */}
        <div className="product-page-custom-pagination absolute bottom-2 left-2 !w-auto flex space-x-2 z-10"></div>
      </div>
    </div>
  );
}
