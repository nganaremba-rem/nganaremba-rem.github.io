import Link from "next/link";

export default function NotFound() {
  return (
    <main className="missing">
      <div className="wrap copy">
        <h2>There’s nothing at this address.</h2>
        <Link className="plain-button" href="/">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
