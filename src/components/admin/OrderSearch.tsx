'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { matchesOrderId } from '@/lib/orderNumber';

type OrderIdentifier = { id: string; orderNumber?: string };
const SearchContext = createContext('');

export function OrderSearch({ orders, children }: { orders: OrderIdentifier[]; children: ReactNode }) {
  const [query, setQuery] = useState('');
  const hasResults = orders.some(order => matchesOrderId(order.id, order.orderNumber, query));
  return <SearchContext.Provider value={query}>
    <div className="mb-4 flex flex-wrap items-end gap-2">
      <label className="block text-xs font-medium text-black/70">Search by order ID
        <input type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Order number or full ID" className="mt-1 block w-64 max-w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-black" />
      </label>
      {query && <button type="button" onClick={() => setQuery('')} className="px-2 py-2 text-sm text-brand underline">Clear</button>}
    </div>
    {!hasResults && <p role="status" className="admin-card mb-4 px-5 py-4 text-sm text-black/60">No orders found.</p>}
    {children}
  </SearchContext.Provider>;
}

export function OrderSearchRow({ id, orderNumber, children }: OrderIdentifier & { children: ReactNode }) {
  const query = useContext(SearchContext);
  return matchesOrderId(id, orderNumber, query) ? children : null;
}
