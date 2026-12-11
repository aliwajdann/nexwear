'use client';

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { useRouter } from 'next/navigation';

const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'];
type EditorKey = { id: string; layout: 'desktop' | 'mobile' };
type EditorContextValue = { open: EditorKey | null; setOpen: Dispatch<SetStateAction<EditorKey | null>> };
const EditorContext = createContext<EditorContextValue | null>(null);

export function OrderEditorProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<EditorKey | null>(null);
  return <EditorContext.Provider value={{ open, setOpen }}>{children}</EditorContext.Provider>;
}

function useEditor() {
  const context = useContext(EditorContext);
  if (!context) throw new Error('OrderEditorProvider is missing');
  return context;
}

type Props = { id: string; layout: 'desktop' | 'mobile'; status: string; courier: string; trackingNumber: string; trackingUrl: string; cod: boolean; collected: boolean };

export function OrderEditButton({ id, layout }: Pick<Props, 'id' | 'layout'>) {
  const { open, setOpen } = useEditor();
  const expanded = open?.id === id && open.layout === layout;
  return <button type="button" className="mt-2 block text-xs font-medium text-brand underline" aria-expanded={expanded}
    aria-controls={expanded ? `order-editor-${layout}-${id}` : undefined}
    onClick={() => setOpen(expanded ? null : { id, layout })}>Edit</button>;
}

export default function OrderControls(props: Props) {
  const { open } = useEditor();
  if (open?.id !== props.id || open.layout !== props.layout) return null;
  const editor = <EditorForm {...props} />;
  return props.layout === 'desktop'
    ? <tr><td colSpan={8} className="border-t border-champagne/20 bg-champagne/5 px-5 py-4">{editor}</td></tr>
    : editor;
}

function EditorForm({ id, layout, status, courier, trackingNumber, trackingUrl, cod, collected }: Props) {
  const router = useRouter();
  const { setOpen } = useEditor();
  const [state, setState] = useState({ status, courier, trackingNumber, trackingUrl });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [wasCollected, setWasCollected] = useState(collected);

  async function save(action: 'fulfillment' | 'collect') {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/admin/orders/' + encodeURIComponent(id), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action === 'collect' ? { action } : { action, ...state }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save');
      if (action === 'fulfillment') setOpen(current => current?.id === id && current.layout === layout ? null : current);
      else { setWasCollected(true); setMessage('COD collection recorded.'); }
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save');
    } finally { setBusy(false); }
  }

  const input = 'mt-1 w-full rounded border border-black/20 bg-white px-2 py-2 text-sm';
  return <form id={`order-editor-${layout}-${id}`} className="mt-4 space-y-3 border-t border-champagne/25 pt-4 text-xs md:mt-0 md:border-0 md:pt-0"
    onSubmit={event => { event.preventDefault(); void save('fulfillment'); }}>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block">Fulfillment<select className={input} value={state.status} onChange={e => setState({ ...state, status: e.target.value })}>
        {!statuses.includes(state.status) && <option value={state.status}>{state.status === 'awaiting_payment' ? 'On hold for payment' : state.status}</option>}
        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
      </select></label>
      {(['courier', 'trackingNumber', 'trackingUrl'] as const).map(k => <label key={k} className="block">
        {k === 'trackingNumber' ? 'Tracking number' : k === 'trackingUrl' ? 'Tracking link (HTTPS)' : 'Courier'}
        <input className={input} value={state[k]} onChange={e => setState({ ...state, [k]: e.target.value })} />
      </label>)}
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <button type="submit" disabled={busy} className="rounded bg-black px-3 py-2 text-white disabled:opacity-50">Save</button>
      <button type="button" disabled={busy} onClick={() => setOpen(null)} className="px-2 py-2 underline">Cancel</button>
      {cod && !wasCollected && <button type="button" disabled={busy} onClick={() => void save('collect')} className="px-2 py-2 underline">Mark COD collected</button>}
      {cod && wasCollected && <span>COD collected</span>}
    </div>
    {message && <p role="status" className="text-sm">{message}</p>}
  </form>;
}
