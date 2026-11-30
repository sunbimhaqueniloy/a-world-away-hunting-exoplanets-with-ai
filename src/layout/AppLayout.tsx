import type { ReactNode } from "react";

export interface Page { path: string; label: string; element: ReactNode }

export function AppLayout({ pages, current }: { pages: Page[]; current: Page }) {
  return (
    <>
      <header>
        <a className="brand" href="#/">A World Away</a>
        <nav aria-label="Main">
          {pages.map((p) => (
            <a key={p.path} href={`#${p.path}`} aria-current={p === current ? "page" : undefined}>{p.label}</a>
          ))}
        </nav>
      </header>
      <main>{current.element}</main>
      <footer>A triage aid, not a scientific confirmation.</footer>
    </>
  );
}
