import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="narrow section center">
      <h1>Page not found</h1>
      <p>This page does not exist (anymore). Have a look at my paintings instead.</p>
      <Link className="btn" href="/collections/all">View paintings</Link>
    </div>
  );
}
