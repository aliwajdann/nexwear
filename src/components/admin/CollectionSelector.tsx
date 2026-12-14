'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { AdminCollection, Memberships, StoreCollection, SubCollection } from '@/lib/collections';
import CollectionForm from './CollectionForm';

export default function CollectionSelector({ collections, value, onChange, onCreated, disabled }: {
  collections: AdminCollection[];
  value: Memberships;
  onChange: (value: Memberships) => void;
  onCreated: (entry: StoreCollection) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const selected = collections.filter(entry => value.collectionIds.includes(entry.id));
  const matching = collections.filter(entry => entry.status !== 'deleting' &&
    `${entry.title} ${entry.slug}`.toLowerCase().includes(search.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return;
    searchInput.current?.focus();
    const outside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function toggle(collectionId: string) {
    const ids = value.collectionIds.includes(collectionId) ?
      value.collectionIds.filter(id => id !== collectionId) : [...value.collectionIds, collectionId];
    onChange({ collectionIds: ids, subCollections: value.subCollections.filter(sub => ids.includes(sub.collectionId)) });
  }

  function editSub(collectionId: string, change: Partial<SubCollection>) {
    const current = value.subCollections.find(sub => sub.collectionId === collectionId);
    onChange({ ...value, subCollections: [
      ...value.subCollections.filter(sub => sub.collectionId !== collectionId),
      { name: '', slug: '', ...current, ...change, collectionId },
    ] });
  }

  return (
    <>
      <div className="relative" ref={menu} onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
        <button ref={trigger} type="button" className="admin-input flex items-center justify-between text-left"
          disabled={disabled} aria-expanded={open} aria-controls={id} onClick={() => setOpen(previous => !previous)}>
          Select collections <ChevronDown size={16} aria-hidden />
        </button>
        {open && <div id={id} className="absolute inset-x-0 top-full z-20 mt-2 space-y-2 rounded-xl border border-champagne/40 bg-white p-3 shadow-lg">
          <input ref={searchInput} className="admin-input" type="search" aria-label="Search collections"
            placeholder="Search collections…" value={search} onChange={event => setSearch(event.target.value)}
            onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} />
          <div className="max-h-48 overflow-y-auto" role="group" aria-label="Available collections">
            {matching.length === 0 && <p className="p-2 text-sm text-black/55">No matching collections.</p>}
            {matching.map(entry => (
              <label key={entry.id} className="flex items-center gap-2 rounded-md p-2 text-sm hover:bg-champagne/10">
                <input type="checkbox" checked={value.collectionIds.includes(entry.id)} onChange={() => toggle(entry.id)} />
                <span className="min-w-0 break-words">{entry.title}</span>
                {entry.status === 'draft' && <span className="ml-auto text-xs text-black/55">Draft</span>}
              </label>
            ))}
          </div>
          <button type="button" className="inline-flex items-center gap-2 p-2 text-sm font-medium text-brand"
            onClick={() => { setOpen(false); setCreating(true); }}>
            <Plus size={16} /> Create new collection
          </button>
        </div>}
      </div>
      {value.collectionIds.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Selected collections">
        {value.collectionIds.map(id => {
          const title = selected.find(entry => entry.id === id)?.title ?? 'Unavailable collection';
          return <li key={id} className="flex items-center gap-1 rounded-full bg-champagne/20 py-1 pl-3 pr-1 text-sm">
            {title}
            <button type="button" disabled={disabled} aria-label={`Remove ${title}`} className="rounded-full p-1 hover:bg-white"
              onClick={() => toggle(id)}><X size={14} /></button>
          </li>;
        })}
      </ul>}
      {selected.map(entry => {
        const sub = value.subCollections.find(sub => sub.collectionId === entry.id);
        return <details key={entry.id} open={sub?.name || sub?.slug ? true : undefined}>
          <summary className="cursor-pointer break-words text-sm text-brand">Sub-collection for {entry.title} (optional)</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="block"><span className="admin-label">Name</span>
              <input className="admin-input" disabled={disabled} value={sub?.name ?? ''} maxLength={150}
                onChange={event => editSub(entry.id, {
                  name: event.target.value, ...(event.target.value.trim() ? {} : { slug: '' }),
                })} />
            </label>
            <label className="block"><span className="admin-label">URL slug</span>
              <input className="admin-input" disabled={disabled} value={sub?.slug ?? ''} maxLength={100}
                placeholder="Generated from name" onChange={event => editSub(entry.id, { slug: event.target.value })} />
            </label>
          </div>
        </details>;
      })}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto" onCloseAutoFocus={event => {
          event.preventDefault();
          trigger.current?.focus();
        }}>
          <DialogHeader>
            <DialogTitle>Create collection</DialogTitle>
            <DialogDescription>Your product details stay open while you create a collection.</DialogDescription>
          </DialogHeader>
          <CollectionForm compact onCancel={() => setCreating(false)} onSaved={entry => {
            onCreated(entry);
            onChange({ ...value, collectionIds: [...new Set([...value.collectionIds, entry.id])] });
            setSearch('');
            setCreating(false);
          }} />
        </DialogContent>
      </Dialog>
    </>
  );
}
