import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Header.module.css';

const messages = [
  'COD DELIVERY PKR 300',
  'FREE DELIVERY ON VERIFIED BANK TRANSFER',
];

const nextMessage = (current: number) => (current + 1) % messages.length;
const prevMessage = (current: number) => (current - 1 + messages.length) % messages.length;

const HeaderBar = ({ isHome = false }: { isHome?: boolean }) => {
  const [currentMessage, setCurrentMessage] = useState(0);

  // Auto slide every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => setCurrentMessage(nextMessage), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`${styles.announcement} overflow-hidden`} data-home={isHome || undefined}>
      <div className="flex items-center h-(--storefront-announcement-height) px-2 sm:px-4 justify-center gap-4">

        {/* Left Arrow */}
        <button
          onClick={() => setCurrentMessage(prevMessage)}
          className={`${styles.announcementArrow} hover:bg-gray-800 p-1 rounded transition-colors duration-200 shrink-0`}
          aria-label="Previous message"
        >
          <ChevronLeft size={12} className="sm:w-4 sm:h-4" />
        </button>

        {/* Message Container */}
        <div className="relative h-4 overflow-hidden flex-1 max-w-xs sm:max-w-md">
          <div
            className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${currentMessage * 100}%)` }}
          >
            {messages.map((message, index) => (
              <div
                key={index}
                aria-hidden={currentMessage !== index}
                className="shrink-0 w-full flex items-center justify-center text-[10px] font-medium tracking-wide uppercase whitespace-nowrap"
              >
                {message}
              </div>
            ))}
          </div>
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => setCurrentMessage(nextMessage)}
          className={`${styles.announcementArrow} hover:bg-gray-800 p-1 rounded transition-colors duration-200 shrink-0`}
          aria-label="Next message"
        >
          <ChevronRight size={12} className="sm:w-4 sm:h-4" />
        </button>

      </div>
    </div>
  );
};

export default HeaderBar;
