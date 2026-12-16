import type { Metadata } from 'next';
import CheckoutForm from './CheckoutForm';
export const metadata: Metadata = { title: 'Checkout | Roman van Gelder Fine Art', robots: { index: false } };
export default function Checkout() {
  return (
    <div className="wrap section">
      <h1>Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
