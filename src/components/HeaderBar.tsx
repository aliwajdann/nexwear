import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const messages = [
  'COD DELIVERY PKR 300',
  'FREE DELIVERY ON VERIFIED BANK TRANSFER',
];

const nextMessage = (current: number) => (current + 1) % messages.length;
const prevMessage = (current: number) => (current - 1 + messages.length) % messages.length;

const HeaderBar = () => {
  const [currentMessage, setCurrentMessage] = useState(0);

  // Auto slide every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => setCurrentMessage(nextMessage), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative z-50 flex h-(--storefront-announcement-height) items-center justify-center gap-2 bg-brand px-2 text-inverse sm:gap-4 sm:px-4">
      <button
        onClick={() => setCurrentMessage(prevMessage)}
        className="shrink-0 rounded p-1 transition-colors duration-200 hover:bg-inverse/10"
        aria-label="Previous message"
      >
        <ChevronLeft size={12} className="sm:w-4 sm:h-4" />
      </button>

      <div className="min-w-0 flex-1 overflow-hidden max-w-xs sm:max-w-md">
        <div
          className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${currentMessage * 100}%)` }}
        >
          {messages.map((message, index) => (
            <div
              key={index}
              aria-hidden={currentMessage !== index}
              className="w-full shrink-0 text-center text-[10px] leading-4 tracking-wide whitespace-nowrap sm:text-[11px]"
            >
              {message}
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => setCurrentMessage(nextMessage)}
        className="shrink-0 rounded p-1 transition-colors duration-200 hover:bg-inverse/10"
        aria-label="Next message"
      >
        <ChevronRight size={12} className="sm:w-4 sm:h-4" />
      </button>
    </div>
  );
};

export default HeaderBar;
