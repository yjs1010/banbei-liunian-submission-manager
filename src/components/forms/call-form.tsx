"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect } from "@/components/field";
import { nowISO, todayISO } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { useData } from "@/lib/store";
import {
  CALL_STATUSES,
  CALL_TYPES,
  WORK_GENRES,
  type CallForSubmission,
  type WorkGenre,
} from "@/lib/types";

export function CallForm({ initial }: { initial?: CallForSubmission }) {
  const { upsertCall } = useData();
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [organizer, setOrganizer] = useState(initial?.organizer ?? "");
  const [type, setType] = useState(initial?.type ?? "征文比赛");
  const [startAt, setStartAt] = useState(initial?.startAt ?? "");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "");
  const [suitableGenres, setSuitableGenres] = useState<WorkGenre[]>(
    initial?.suitableGenres ?? [],
  );
  const [wordCountRequirement, setWordCountRequirement] = useState(
    initial?.wordCountRequirement ?? "",
  );
  const [theme, setTheme] = useState(initial?.theme ?? "");
  const [prize, setPrize] = useState(initial?.prize ?? "");
  const [submissionMethod, setSubmissionMethod] = useState(
    initial?.submissionMethod ?? "",
  );
  const [source, setSource] = useState(initial?.source ?? "");
  const [verifiedAt, setVerifiedAt] = useState(
    initial?.verifiedAt ?? todayISO(),
  );
  const [status, setStatus] = useState(initial?.status ?? "进行中");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState("");

  function toggleGenre(g: WorkGenre) {
    setSuitableGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g],
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("请填写征稿名称。");
      return;
    }
    const ts = nowISO();
    const call: CallForSubmission = {
      id: initial?.id ?? createId("call"),
      name: name.trim(),
      organizer,
      type,
      startAt: startAt || null,
      deadline: deadline || null,
      suitableGenres,
      wordCountRequirement,
      theme,
      prize,
      submissionMethod,
      source,
      verifiedAt: verifiedAt || null,
      status,
      notes,
      createdAt: initial?.createdAt ?? ts,
      updatedAt: ts,
      isSample: initial?.isSample ?? false,
    };
    upsertCall(call);
    router.push(`/calls/${call.id}`);
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-5">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="征稿名称" className="sm:col-span-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="主办方">
          <Input
            value={organizer}
            onChange={(e) => setOrganizer(e.target.value)}
          />
        </Field>
        <Field label="征稿类型">
          <NativeSelect
            value={type}
            onChange={(e) => setType(e.target.value as CallForSubmission["type"])}
          >
            {CALL_TYPES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="开始日期">
          <Input
            type="date"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
          />
        </Field>
        <Field label="截止日期">
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </Field>
        <Field label="适合体裁" className="sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {WORK_GENRES.map((g) => (
              <label
                key={g}
                className="flex items-center gap-1.5 text-sm text-muted-foreground"
              >
                <input
                  type="checkbox"
                  checked={suitableGenres.includes(g)}
                  onChange={() => toggleGenre(g)}
                />
                {g}
              </label>
            ))}
          </div>
        </Field>
        <Field label="字数要求">
          <Input
            value={wordCountRequirement}
            onChange={(e) => setWordCountRequirement(e.target.value)}
          />
        </Field>
        <Field label="投稿方式">
          <Input
            value={submissionMethod}
            onChange={(e) => setSubmissionMethod(e.target.value)}
          />
        </Field>
        <Field label="主题" className="sm:col-span-2">
          <Input value={theme} onChange={(e) => setTheme(e.target.value)} />
        </Field>
        <Field label="奖金/稿费" className="sm:col-span-2">
          <Input value={prize} onChange={(e) => setPrize(e.target.value)} />
        </Field>
        <Field label="来源">
          <Input value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
        <Field label="核验日期">
          <Input
            type="date"
            value={verifiedAt}
            onChange={(e) => setVerifiedAt(e.target.value)}
          />
        </Field>
        <Field label="状态">
          <NativeSelect
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as CallForSubmission["status"])
            }
          >
            {CALL_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="备注" className="sm:col-span-2">
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </Field>
      </div>
      <div className="flex gap-2">
        <Button type="submit">{initial ? "保存" : "创建"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
