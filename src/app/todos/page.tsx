"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TodoForm } from "@/components/forms/todo-form";
import { Field, NativeSelect } from "@/components/field";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge } from "@/components/status-badge";
import { daysBetween, todayISO } from "@/lib/dates";
import { useData } from "@/lib/store";
import type { TodoItem } from "@/lib/types";

function targetHref(todo: TodoItem): string | null {
  if (!todo.targetId) return null;
  if (todo.targetType === "work") return `/works/${todo.targetId}`;
  if (todo.targetType === "submission") return `/submissions/${todo.targetId}`;
  if (todo.targetType === "venue") return `/venues/${todo.targetId}`;
  if (todo.targetType === "call") return `/calls/${todo.targetId}`;
  return null;
}

function targetLabel(
  todo: TodoItem,
  db: ReturnType<typeof useData>["db"],
): string {
  if (todo.targetType === "none" || !todo.targetId) return "无关联";
  if (todo.targetType === "work")
    return db.works.find((w) => w.id === todo.targetId)?.name ?? "作品";
  if (todo.targetType === "submission") {
    const s = db.submissions.find((x) => x.id === todo.targetId);
    return s ? `${s.workName} → ${s.venueName}` : "投稿";
  }
  if (todo.targetType === "venue")
    return db.venues.find((v) => v.id === todo.targetId)?.name ?? "期刊";
  if (todo.targetType === "call")
    return db.calls.find((c) => c.id === todo.targetId)?.name ?? "征稿";
  return "";
}

export default function TodosPage() {
  const { db, hydrated, upsertTodo, deleteTodo } = useData();
  const [status, setStatus] = useState("待处理");
  const [editing, setEditing] = useState<string | null>(null);

  const list = useMemo(() => {
    return db.todos
      .filter((t) => (status === "全部" ? true : t.status === status))
      .sort((a, b) => {
        const order = { 高: 0, 中: 1, 低: 2 };
        if (a.status !== b.status) {
          if (a.status === "待处理") return -1;
          if (b.status === "待处理") return 1;
        }
        if (a.priority !== b.priority)
          return order[a.priority] - order[b.priority];
        return (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999");
      });
  }, [db.todos, status]);

  if (!hydrated) return <LoadingScreen />;

  return (
    <div>
      <PageHeader
        title="待办事项"
        description="可以挂在作品、投稿、期刊或征稿上。"
      />

      <div className="mb-8 rounded-xl border bg-card p-4">
        <h2 className="font-heading mb-4 text-lg">新增待办</h2>
        <TodoForm />
      </div>

      <div className="mb-4 max-w-xs">
        <Field label="筛选状态">
          <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>待处理</option>
            <option>已完成</option>
            <option>取消</option>
            <option>全部</option>
          </NativeSelect>
        </Field>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="没有待办"
          description="把今天要处理的跟进、转投、核验先记一笔。"
        />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {list.map((t) => {
            const href = targetHref(t);
            const left = t.dueAt ? daysBetween(todayISO(), t.dueAt) : null;
            return (
              <li key={t.id} className="px-4 py-3">
                {editing === t.id ? (
                  <TodoForm initial={t} onDone={() => setEditing(null)} />
                ) : (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm">
                        {t.content}
                        <span className="ml-2">
                          <SampleBadge show={t.isSample} />
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t.priority}优先级 · {t.status}
                        {t.dueAt
                          ? ` · 截止 ${t.dueAt}${
                              left != null
                                ? left < 0
                                  ? `（过期 ${Math.abs(left)} 天）`
                                  : `（还有 ${left} 天）`
                                : ""
                            }`
                          : ""}
                        {" · "}
                        {href ? (
                          <Link href={href} className="hover:underline">
                            {targetLabel(t, db)}
                          </Link>
                        ) : (
                          targetLabel(t, db)
                        )}
                      </p>
                      {t.notes ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {t.notes}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {t.status === "待处理" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            upsertTodo({
                              ...t,
                              status: "已完成",
                              updatedAt: new Date().toISOString(),
                            })
                          }
                        >
                          完成
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditing(t.id)}
                      >
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteTodo(t.id)}
                      >
                        删除
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
