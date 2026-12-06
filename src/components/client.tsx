"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, SunMoon } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { motion, useReducedMotion } from "motion/react";
import { track } from "@vercel/analytics";
import { navigation } from "@/data/personal";
import { Button } from "./ui/button";

export function Themes({ children }: { children: ReactNode }) {
  return <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>{children}</ThemeProvider>;
}

export function NavMenu() {
  const path = usePathname();
  const { theme, setTheme } = useTheme();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenOn(null);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return <>
    <nav id="main-navigation" aria-label="Main navigation" className={open ? "navigation open" : "navigation"}>
      {navigation.map(({ href, label }) => <Link key={href} href={href} onClick={() => setOpenOn(null)}
        aria-current={(href === "/" ? path === href : path === href || path.startsWith(href + "/")) ? "page" : undefined}>{label}</Link>)}
    </nav>
    <div className="nav-actions">
      <button className="icon-button" aria-label="Cycle color theme: dark, light, system" title="Cycle color theme"
        onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "system" : "dark")}><SunMoon size={19} /></button>
      <Button asChild><Link href="/contact">Hire Me</Link></Button>
      <button id="menu-toggle" className="icon-button menu-toggle" aria-label={open ? "Close menu" : "Open menu"}
        aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpenOn(open ? null : path)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
    </div>
  </>;
}

export function Reveal({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  return <motion.div initial={false} whileInView={reducedMotion ? undefined : { y: [5, 0] }}
    transition={{ duration: 0.35 }} viewport={{ once: true }}>{children}</motion.div>;
}

export function trackEvent(name: string) {
  if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true") track(name);
}

export function ActionLink({ href, children, event, className, download }: {
  href: string; children: ReactNode; event: string; className?: string; download?: boolean;
}) {
  const onClick = () => trackEvent(event);
  return href.startsWith("/") && !download
    ? <Link className={className} href={href} onClick={onClick}>{children}</Link>
    : <a className={className} href={href} onClick={onClick} download={download}>{children}</a>;
}
