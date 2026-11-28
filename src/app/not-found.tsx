import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-24">
      <p className="eyebrow">404</p>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">The product or page you are looking for has moved. Try searching the full range.</p>
      <Button asChild><Link href="/products">Browse products</Link></Button>
    </main>
  );
}
