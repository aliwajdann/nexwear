'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import ProductGrid from './ProductGrid';
import useProducts from '@/hooks/useProducts';

const PAD = 'px-2 md:px-gutter';
const subKey = (sub: { collectionId: string; slug: string }) => `${sub.collectionId}/${sub.slug}`;

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
];

const tagLabel = (t: string) => {
  if (t === 'onsale') return 'On Sale';
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const chip = (active: boolean) =>
  `px-3 py-1.5 rounded-full text-small transition ${active
    ? 'bg-foreground text-inverse border-foreground'
    : 'bg-surface text-foreground border-border hover:border-foreground'
  }`;

const pill = (open: boolean) =>
  `flex items-center gap-1.5 rounded-full px-3 md:px-4 py-1.5 md:py-2 text-small text-foreground transition ${open ? 'border-foreground' : 'border-border hover:border-foreground'
  }`;

export default function ProductsSection() {
  const { products, collections, loading, error } = useProducts();

  const [openMenu, setOpenMenu] = useState<'filters' | 'sort' | null>(null);
  const [sortBy, setSortBy] = useState('featured');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedSubs, setSelectedSubs] = useState<string[]>([]);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const barRef = useRef<HTMLDivElement>(null);

  // Close any dropdown on outside click / Escape
  useEffect(() => {
    if (!openMenu) return;

    const onDown = (e: MouseEvent | TouchEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const list = products;

  const allTags = useMemo(
    () => Array.from(new Set(list.flatMap((p) => p.tags || []))) as string[],
    [list]
  );

  const allSubs = collections.flatMap(entry => entry.subCollections.map(sub => ({
    ...sub, key: subKey(sub), parentTitle: entry.title,
  })));

  const filtered = useMemo(() => {
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    let result = list.filter((p) => {
      if (selectedTags.length && !selectedTags.some((t) => p.tags?.includes(t))) return false;
      if (selectedCollections.length && !p.collectionIds.some(id => selectedCollections.includes(id))) return false;
      if (selectedSubs.length && !p.subCollections.some(sub =>
        (!selectedCollections.length || selectedCollections.includes(sub.collectionId)) && selectedSubs.includes(subKey(sub)))) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      return true;
    });

    if (sortBy === 'price-low') result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') result = [...result].sort((a, b) => b.price - a.price);

    return result;
  }, [list, selectedTags, selectedSubs, selectedCollections, minPrice, maxPrice, sortBy]);

  const toggle = (arr: string[], setArr: (v: string[]) => void, value: string) =>
    setArr(arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]);

  const activeCount =
    selectedTags.length + selectedCollections.length + selectedSubs.length + (minPrice || maxPrice ? 1 : 0);

  const clearAll = () => {
    setSelectedTags([]);
    setSelectedCollections([]);
    setSelectedSubs([]);
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <section className="min-h-screen">
      {/* Toolbar: title left, filters + sort right.
          Not sticky on purpose, so it can never show through or peek out from the header. */}
      <div ref={barRef} className={`relative z-20 ${PAD}`}>
        <div className="flex items-center justify-between gap-3 pb-4">
          <h1 className="text-h4 sm:text-h3">All Products</h1>

          <div className="flex items-center gap-2">
            {/* Filters button */}
            <button
              onClick={() => setOpenMenu((m) => (m === 'filters' ? null : 'filters'))}
              aria-expanded={openMenu === 'filters'}
              disabled={loading}
              className={pill(openMenu === 'filters')}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeCount > 0 && (
                <span className="bg-brand text-inverse text-caption rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                  {activeCount}
                </span>
              )}
            </button>

            {/* Sort button + menu */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu((m) => (m === 'sort' ? null : 'sort'))}
                aria-expanded={openMenu === 'sort'}
                disabled={loading}
                className={pill(openMenu === 'sort')}
              >
                Sort
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${openMenu === 'sort' ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {openMenu === 'sort' && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-surface border border-border rounded-lg shadow-lg py-1 z-30">
                  {sortOptions.map((o) => (
                    <button
                      key={o.value}
                      onClick={() => {
                        setSortBy(o.value);
                        setOpenMenu(null);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-small text-left hover:bg-background"
                    >
                      <span className={sortBy === o.value ? 'font-medium' : ''}>
                        {o.label}
                      </span>
                      {sortBy === o.value && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters dropdown: full width on mobile, small card under the button on desktop */}
        {openMenu === 'filters' && (
          <div className="absolute top-full inset-x-0 md:inset-x-auto md:right-gutter md:w-[380px] bg-surface border-y md:border md:rounded-lg border-border shadow-lg flex flex-col max-h-[70vh]">
            <div className="overflow-y-auto p-4 space-y-5">
              {allTags.length > 0 && (
                <div>
                  <p className="text-small font-medium mb-2">Offers</p>
                  <div className="flex flex-wrap gap-2">
                    {allTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggle(selectedTags, setSelectedTags, tag)}
                        className={chip(selectedTags.includes(tag))}
                      >
                        {tagLabel(tag)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {collections.length > 0 && <div>
                <p className="text-small font-medium mb-2">Collections</p>
                <div className="flex flex-wrap gap-2">
                  {collections.map(entry => <button key={entry.id} aria-pressed={selectedCollections.includes(entry.id)}
                    onClick={() => toggle(selectedCollections, setSelectedCollections, entry.id)}
                    className={chip(selectedCollections.includes(entry.id))}>{entry.title}</button>)}
                </div>
              </div>}

              {allSubs.length > 0 && (
                <div>
                  <p className="text-small font-medium mb-2">Sub-collections</p>
                  <div className="flex flex-wrap gap-2">
                    {allSubs.map((s) => (
                      <button
                        key={s.key}
                        aria-pressed={selectedSubs.includes(s.key)}
                        onClick={() => toggle(selectedSubs, setSelectedSubs, s.key)}
                        className={chip(selectedSubs.includes(s.key))}
                      >
                        {s.name} · {s.parentTitle}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-small font-medium mb-2">Price (Rs.)</p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full border border-border bg-surface rounded-lg px-3 py-2 text-body outline-none focus:border-foreground"
                  />
                  <span className="text-muted">–</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full border border-border bg-surface rounded-lg px-3 py-2 text-body outline-none focus:border-foreground"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border p-4">
              <button
                onClick={clearAll}
                disabled={activeCount === 0}
                className="text-small underline text-foreground disabled:opacity-30 disabled:no-underline"
              >
                Clear all
              </button>
              <button
                onClick={() => setOpenMenu(null)}
                className="bg-brand text-inverse rounded-full px-6 py-2.5 text-small hover:bg-brand-hover transition-colors"
              >
                Show {filtered.length} results
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="relative z-0 md:px-gutter">
        <ProductGrid
          products={filtered}
          loading={loading}
          emptyState={(
            <div className="py-20 text-center text-muted">
              <p>{error ? 'Products could not be loaded.' : 'No products match your filters.'}</p>
              <button onClick={clearAll} className="mt-3 underline text-foreground text-small">
                Clear all
              </button>
            </div>
          )}
        />
      </div>
    </section>
  );
}
