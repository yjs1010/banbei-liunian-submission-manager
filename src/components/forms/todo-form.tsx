"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect } from "@/components/field";
import { nowISO } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { useData } from "@/lib/store";
import {
  TODO_PRIORITIES,
  TODO_STATUSES,
  type TodoItem,
  type TodoTargetType,
} from "@/lib/types";

export function TodoForm({
  initial,
  onDone,
}: {
  initial?: TodoItem;
  onDone?: () => void;
}) {
  const { db, upsertTodo } = useData();
  const [content, setContent] = useState(initial?.content ?? "");
  const [targetType, setTargetType] = useState<TodoTargetType>(
    initial?.targetType ?? "none",
  );
  const [targetId, setTargetId] = useState(initial?.targetId ?? "");
  const [dueAt, setDueAt] = useState(initial?.dueAt ?? "");
  const [priority, setPriority] = useState(initial?.priority ?? "中");
  const [status, setStatus] = useState(initial?.status ?? "待处理");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState("");

  const options =
    targetType === "work"
      ? db.works.map((x) => ({ id: x.id, name: x.name }))
      : targetType === "submission"
        ? db.submissions.map((x) => ({
            id: x.id,
            name: `${x.workName} → ${x.venueName}`,
          }))
        : targetType === "venue"
          ? db.venues.map((x) => ({ id: x.id, name: x.name }))
          : targetType === "call"
            ? db.calls.map((x) => ({ id: x.id, name: x.name }))
            : [];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      setError("请填写待办内容。");
      return;
    }
    const ts = nowISO();
    upsertTodo({
      id: initial?.id ?? createId("todo"),
      content: content.trim(),
      targetType,
      targetId: targetType === "none" ? null : targetId || null,
      dueAt: dueAt || null,
      priority,
      status,
      notes,
      createdAt: initial?.createdAt ?? ts,
      updatedAt: ts,
      isSample: initial?.isSample ?? false,
    });
    onDone?.();
    if (!initial) {
      setContent("");
      setNotes("");
      setError("");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Field label="待办内容">
        <Input value={content} onChange={(e) => setContent(e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="关联对象">
          <NativeSelect
            value={targetType}
            onChange={(e) => {
              const next = e.target.value as TodoTargetType;
              setTargetType(next);
              setTargetId("");
            }}
          >
            <option value="none">无</option>
            <option value="work">作品</option>
            <option value="submission">投稿</option>
            <option value="venue">期刊/平台</option>
            <option value="call">征稿机会</option>
          </NativeSelect>
        </Field>
        {targetType !== "none" ? (
          <Field label="具体对象">
            <NativeSelect
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
            >
              <option value="">请选择</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        ) : null}
        <Field label="截止日期">
          <Input
            type="date"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
          />
        </Field>
        <Field label="优先级">
          <NativeSelect
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as TodoItem["priority"])
            }
          >
            {TODO_PRIORITIES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="状态">
          <NativeSelect
            value={status}
            onChange={(e) => setStatus(e.target.value as TodoItem["status"])}
          >
            {TODO_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <Field label="备注">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
        />
      </Field>
      <div>
        <Button type="submit">{initial ? "保存" : "添加待办"}</Button>
      </div>
    </form>
  );
}
