import Link from "next/link";

export default function NotFound() {
  return (
    <main className="inner flex min-h-svh flex-col items-start justify-center">
      <h1 className="inner-title">This page didn&apos;t echo.</h1>
      <p className="inner-intro">
        It may have moved. <Link href="/">Back to home →</Link>
      </p>
    </main>
  );
}
