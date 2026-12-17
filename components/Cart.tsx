'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { formatPrice } from '@/lib/site';
import { trackItems, toItem } from '@/lib/analytics';

export type CartItem = { handle: string; title: string; price: number; image: string; size: string };
type Ctx = { items: CartItem[]; add: (i: CartItem) => void; remove: (h: string) => void; clear: () => void; open: boolean; setOpen: (o: boolean) => void };
const CartContext = createContext<Ctx | null>(null);
const KEY = 'rvg-cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch {}
  }, []);
  const save = (next: CartItem[]) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const value: Ctx = {
    items,
    add: (i) => {
      if (!items.some((x) => x.handle === i.handle)) trackItems('add_to_cart', [toItem(i)]);
      save([...items.filter((x) => x.handle !== i.handle), i]);
      setOpen(true);
    },
    remove: (h) => {
      const gone = items.find((x) => x.handle === h);
      if (gone) trackItems('remove_from_cart', [toItem(gone)]);
      save(items.filter((x) => x.handle !== h));
    },
    clear: () => save([]),
    open,
    setOpen,
  };
  return (
    <CartContext.Provider value={value}>
      {children}
      {open && <CartDrawer />}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
};

function CartDrawer() {
  const { items, remove, setOpen } = useCart();
  const subtotal = items.reduce((s, i) => s + i.price, 0);
  return (
    <>
      <div className="drawer-bg" onClick={() => setOpen(false)} />
      <aside className="drawer" role="dialog" aria-label="Shopping cart">
        <div className="section-head" style={{ marginBottom: 8 }}>
          <h2 style={{ fontSize: '1.6rem', margin: 0 }}>Your cart</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close cart">✕</button>
        </div>
        <div className="drawer-items">
          {items.length === 0 && <p className="muted">Your cart is empty.</p>}
          {items.map((i) => (
            <div className="line" key={i.handle}>
              <img src={i.image} alt="" />
              <div>
                <Link href={`/products/${i.handle}`} onClick={() => setOpen(false)}>{i.title}</Link>
                <div className="muted" style={{ fontSize: 13 }}>{i.size}</div>
                <button className="linkish" onClick={() => remove(i.handle)}>Remove</button>
              </div>
              <div>{formatPrice(i.price)}</div>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <>
            <div className="totals"><div className="grand"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div></div>
            <p className="muted" style={{ fontSize: 13, marginTop: 0 }}>Shipping is calculated at checkout.</p>
            <Link className="btn btn-block" href="/checkout" onClick={() => setOpen(false)}>Check out</Link>
          </>
        )}
      </aside>
    </>
  );
}

export function AddToCart({ item, sold }: { item: CartItem; sold: boolean }) {
  const { add, items } = useCart();
  if (sold) return <button className="btn btn-block" disabled>Sold</button>;
  const inCart = items.some((i) => i.handle === item.handle);
  return (
    <button className="btn btn-block" onClick={() => add(item)}>
      {inCart ? 'In your cart: view cart' : 'Add to cart'}
    </button>
  );
}

export function CartButton() {
  const { items, setOpen } = useCart();
  return (
    <button className="icon-btn" onClick={() => setOpen(true)} aria-label={`Cart, ${items.length} items`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
      {items.length > 0 && <span className="cart-count">{items.length}</span>}
    </button>
  );
}
