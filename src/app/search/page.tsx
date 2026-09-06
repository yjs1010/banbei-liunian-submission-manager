"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import { HIT_TYPE_LABEL, searchAll } from "@/lib/search";
import { useData } from "@/lib/store";
import { useRouter } from "next/navigation";

function Inner() {
  const { db, hydrated } = useData();
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const hits = useMemo(() => (q.trim() ? searchAll(db, q) : []), [db, q]);

  if (!hydrated) return <LoadingScreen />;

  const groups = (["work", "venue", "submission", "call", "todo"] as const)
    .map((type) => ({ type, items: hits.filter((h) => h.type === type) }))
    .filter((g) => g.items.length > 0);

  return (
    <div>
      <PageHeader
        title="搜索"
        description="可同时找到期刊、投给它的作品，以及相关投稿记录。"
      />
      <form
        className="mb-8 max-w-lg"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const next = String(fd.get("q") ?? "");
          router.push(`/search?q=${encodeURIComponent(next)}`);
        }}
      >
        <Input name="q" defaultValue={q} placeholder="例如：青年文学、示例作品A" />
      </form>
      {!q.trim() ? (
        <p className="text-sm text-muted-foreground">输入关键词后回车。</p>
      ) : hits.length === 0 ? (
        <p className="text-sm text-muted-foreground">没有与「{q}」匹配的记录。</p>
      ) : (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.type}>
              <h2 className="font-heading mb-3 text-lg">{HIT_TYPE_LABEL[g.type]}</h2>
              <ul className="divide-y rounded-xl border bg-card">
                {g.items.map((h) => (
                  <li key={h.id}>
                    <Link
                      href={h.href}
                      className="block px-4 py-3 hover:bg-muted/50"
                    >
                      <p className="text-sm">{h.title}</p>
                      <p className="text-xs text-muted-foreground">{h.subtitle}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Inner />
    </Suspense>
  );
}
