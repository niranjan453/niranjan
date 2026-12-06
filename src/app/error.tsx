"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap page-intro"><p className="eyebrow">Page error</p><h1>Something went wrong.</h1><p className="lede">Try loading this page again.</p>
    <div className="actions"><Button onClick={reset}>Try again</Button><Link className="button secondary" href="/">Back to home</Link></div>
  </div>;
}
