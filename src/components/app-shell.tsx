"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalSearch } from "@/components/global-search";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "首页" },
  { href: "/works", label: "作品库" },
  { href: "/submissions", label: "投稿记录" },
  { href: "/venues", label: "期刊与平台" },
  { href: "/calls", label: "征稿机会" },
  { href: "/todos", label: "待办事项" },
  { href: "/stats", label: "数据统计" },
  { href: "/settings", label: "设置" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-full">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex w-56 flex-col border-r bg-sidebar transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="border-b px-5 py-6">
          <Link href="/" onClick={() => setOpen(false)} className="block">
            <p className="font-heading text-lg tracking-widest">半杯流年工作台</p>
            <p className="mt-1 text-xs tracking-wider text-muted-foreground">
              作品、投稿与时间
            </p>
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition-colors",
                isActive(pathname, item.href)
                  ? "bg-sidebar-accent text-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="px-5 py-4 text-[11px] tracking-wide text-muted-foreground">
          V0.1 · 投稿管理
        </p>
      </aside>

      {open ? (
        <button
          type="button"
          aria-label="关闭菜单"
          className="fixed inset-0 z-20 bg-black/20 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background/90 px-4 py-2.5 backdrop-blur">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="打开菜单"
          >
            {open ? <X /> : <Menu />}
          </Button>
          <GlobalSearch />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
