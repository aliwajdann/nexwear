'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

const links = [
    { name: 'All products', href: '/admin/products' },
    { name: 'Collections', href: '/admin/collections' },
    { name: 'Orders', href: '/admin/orders' },
    { name: 'Cart activity', href: '/admin/cartactivity' },
];

export default function AdminNav() {
    const pathname = usePathname();

    return (
        <nav className="mb-8 flex items-center gap-3" aria-label="Admin">
            <Link
                href="/admin"
                aria-label="Back to dashboard"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne/40 bg-white transition-colors hover:border-brand hover:text-brand"
            >
                <ArrowLeft size={18} />
            </Link>

            <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {links.map(({ name, href }) => {
                    const active = pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? 'page' : undefined}
                            className={`shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-colors ${active
                                ? 'bg-brand text-white'
                                : 'border border-champagne/40 bg-white text-black/70 hover:border-brand hover:text-brand'
                                }`}
                        >
                            {name}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}