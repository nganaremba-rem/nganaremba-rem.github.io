import Link from "next/link";

export default function NotFound() {
  return (
    <main className="hero">
      <div className="wrap copy">
        <h2>There’s nothing at this address.</h2>
        <Link className="button solid" href="/">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
