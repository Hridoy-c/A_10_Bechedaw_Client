import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>We cannot find that page.</p>
      <Link href="/">Go to home</Link>
    </main>
  );
}