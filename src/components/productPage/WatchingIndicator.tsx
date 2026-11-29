'use client';
import { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';

const randomCount = () => Math.floor(Math.random() * 41) + 10; // 10-50

export default function WatchingIndicator() {
  const [watchingCount, setWatchingCount] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setWatchingCount(randomCount());

    // Update watching count every 5 seconds
    let swapTimer: ReturnType<typeof setTimeout>;
    const interval = setInterval(() => {
      setIsVisible(false); // fade out
      swapTimer = setTimeout(() => {
        setWatchingCount(randomCount());
        setIsVisible(true); // fade in
      }, 200);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(swapTimer);
    };
  }, []);

  if (watchingCount === null) return null;

  return (
    <div className="flex py-4 select-none">
      <div
        className={`transition-all duration-300 ${isVisible ? 'opacity-100 scale-100' : 'opacity-70 scale-95'
          }`}
      >
        <div className="bg-brand text-inverse rounded-md md:rounded-full px-4 py-2 flex items-center space-x-2 shadow-sm">
          <Eye size={16} />
          <span className="text-small font-medium">
            {watchingCount} People watching this product now!
          </span>
        </div>
      </div>
    </div>
  );
}