"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { HIT_TYPE_LABEL, searchAll } from "@/lib/search";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
  const { db, hydrated } = useData();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);

  const hits = useMemo(
    () => (hydrated && q.trim() ? searchAll(db, q).slice(0, 12) : []),
    [db, hydrated, q],
  );
  const open = focused && q.trim().length > 0;

  return (
    <div className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          window.setTimeout(() => setFocused(false), 180);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            router.push(`/search?q=${encodeURIComponent(q.trim())}`);
            setFocused(false);
          }
          if (e.key === "Escape") setFocused(false);
        }}
        placeholder="搜索作品、期刊、投稿…"
        className="h-8 bg-background/80 pl-8"
      />
      {open && (
        <div className="absolute z-40 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-md">
          {hits.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">
              没有匹配结果，回车查看全部
            </p>
          ) : (
            <ul className="max-h-80 overflow-auto py-1">
              {hits.map((hit) => (
                <li key={`${hit.type}-${hit.id}`}>
                  <button
                    type="button"
                    className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left hover:bg-muted"
                    onClick={() => {
                      router.push(hit.href);
                      setQ("");
                      setFocused(false);
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">
                        {HIT_TYPE_LABEL[hit.type]}
                      </span>
                      <span className="text-sm">{hit.title}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {hit.subtitle}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className={cn(
              "w-full border-t px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted",
            )}
            onClick={() => {
              router.push(`/search?q=${encodeURIComponent(q.trim())}`);
              setFocused(false);
            }}
          >
            查看全部结果
          </button>
        </div>
      )}
    </div>
  );
}
