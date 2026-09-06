"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect } from "@/components/field";
import { addDays, nowISO, todayISO } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { useData } from "@/lib/store";
import {
  SUBMISSION_METHODS,
  SUBMISSION_STATUSES,
  SUBMISSION_TYPES,
  type Submission,
} from "@/lib/types";

export function SubmissionForm({
  initial,
  presetWorkId,
}: {
  initial?: Submission;
  presetWorkId?: string;
}) {
  const { db, upsertSubmission, upsertWork } = useData();
  const router = useRouter();
  const [workId, setWorkId] = useState(
    initial?.workId ?? presetWorkId ?? db.works[0]?.id ?? "",
  );
  const [venueId, setVenueId] = useState(
    initial?.venueId ?? db.venues[0]?.id ?? "",
  );
  const [callId, setCallId] = useState(initial?.callId ?? "");
  const [type, setType] = useState(initial?.type ?? "纸媒首投");
  const [submittedAt, setSubmittedAt] = useState(
    initial?.submittedAt ?? todayISO(),
  );
  const [method, setMethod] = useState(initial?.method ?? "邮箱");
  const work = db.works.find((w) => w.id === workId);
  const venue = db.venues.find((v) => v.id === venueId);
  const [manuscriptVersion, setManuscriptVersion] = useState(
    initial?.manuscriptVersion ?? work?.currentVersion ?? "v1.0",
  );
  const [expectedReviewDays, setExpectedReviewDays] = useState(
    String(
      initial?.expectedReviewDays ?? venue?.expectedReviewDays ?? 30,
    ),
  );
  const [expectedResultAt, setExpectedResultAt] = useState(
    initial?.expectedResultAt ?? "",
  );
  const [status, setStatus] = useState(initial?.status ?? "已投稿");
  const [resultAt, setResultAt] = useState(initial?.resultAt ?? "");
  const [fee, setFee] = useState(initial?.fee ?? "");
  const [editorFeedback, setEditorFeedback] = useState(
    initial?.editorFeedback ?? "",
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [plannedResubmitAt, setPlannedResubmitAt] = useState(
    initial?.plannedResubmitAt ?? "",
  );
  const [error, setError] = useState("");

  const autoExpected = useMemo(() => {
    const days = Number(expectedReviewDays);
    if (!submittedAt || !Number.isFinite(days)) return "";
    return addDays(submittedAt, days);
  }, [submittedAt, expectedReviewDays]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const currentWork = db.works.find((w) => w.id === workId);
    const currentVenue = db.venues.find((v) => v.id === venueId);
    if (!currentWork || !currentVenue) {
      setError("请选择作品和投稿对象。");
      return;
    }
    const ts = nowISO();
    const sub: Submission = {
      id: initial?.id ?? createId("sub"),
      workId,
      workName: currentWork.name,
      venueId,
      venueName: currentVenue.name,
      callId: callId || null,
      type,
      submittedAt,
      method,
      manuscriptVersion,
      expectedReviewDays: Number(expectedReviewDays) || 0,
      expectedResultAt: expectedResultAt || autoExpected || null,
      status,
      resultAt: resultAt || null,
      fee,
      editorFeedback,
      notes,
      plannedResubmitAt: plannedResubmitAt || null,
      createdAt: initial?.createdAt ?? ts,
      updatedAt: ts,
      isSample: initial?.isSample ?? false,
    };
    upsertSubmission(sub);
    if (
      ["已投稿", "审稿中", "需跟进", "拟转投"].includes(status) &&
      currentWork.status !== "已发表"
    ) {
      upsertWork({ ...currentWork, status: "投稿中", updatedAt: ts });
    }
    if (status === "已发表") {
      upsertWork({ ...currentWork, status: "已发表", updatedAt: ts });
    }
    router.push(`/submissions/${sub.id}`);
  }

  if (db.works.length === 0 || db.venues.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        请先在作品库和期刊与平台中各建立至少一条记录，再新增投稿。
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-5">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="作品">
          <NativeSelect
            value={workId}
            onChange={(e) => {
              setWorkId(e.target.value);
              const w = db.works.find((x) => x.id === e.target.value);
              if (w) setManuscriptVersion(w.currentVersion);
            }}
          >
            {db.works.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
                {w.isSample ? "（示例）" : ""}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="投稿对象">
          <NativeSelect
            value={venueId}
            onChange={(e) => {
              setVenueId(e.target.value);
              const v = db.venues.find((x) => x.id === e.target.value);
              if (v?.expectedReviewDays != null) {
                setExpectedReviewDays(String(v.expectedReviewDays));
              }
            }}
          >
            {db.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
                {v.isSample ? "（示例）" : ""}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="投稿类型">
          <NativeSelect
            value={type}
            onChange={(e) => setType(e.target.value as Submission["type"])}
          >
            {SUBMISSION_TYPES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="投稿方式">
          <NativeSelect
            value={method}
            onChange={(e) => setMethod(e.target.value as Submission["method"])}
          >
            {SUBMISSION_METHODS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="投稿日期">
          <Input
            type="date"
            value={submittedAt}
            onChange={(e) => setSubmittedAt(e.target.value)}
          />
        </Field>
        <Field label="使用稿件版本">
          <Input
            value={manuscriptVersion}
            onChange={(e) => setManuscriptVersion(e.target.value)}
          />
        </Field>
        <Field label="预计审稿天数">
          <Input
            type="number"
            min={0}
            value={expectedReviewDays}
            onChange={(e) => setExpectedReviewDays(e.target.value)}
          />
        </Field>
        <Field
          label="预计结果日期"
          hint={autoExpected ? `按天数自动计算为 ${autoExpected}，可手动覆盖` : undefined}
        >
          <Input
            type="date"
            value={expectedResultAt}
            onChange={(e) => setExpectedResultAt(e.target.value)}
            placeholder={autoExpected}
          />
        </Field>
        <Field label="当前状态">
          <NativeSelect
            value={status}
            onChange={(e) => setStatus(e.target.value as Submission["status"])}
          >
            {SUBMISSION_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="实际结果日期">
          <Input
            type="date"
            value={resultAt}
            onChange={(e) => setResultAt(e.target.value)}
          />
        </Field>
        <Field label="关联征稿机会">
          <NativeSelect
            value={callId}
            onChange={(e) => setCallId(e.target.value)}
          >
            <option value="">无</option>
            {db.calls.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.isSample ? "（示例）" : ""}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="计划转投日期">
          <Input
            type="date"
            value={plannedResubmitAt}
            onChange={(e) => setPlannedResubmitAt(e.target.value)}
          />
        </Field>
        <Field label="稿费/奖金" className="sm:col-span-2">
          <Input value={fee} onChange={(e) => setFee(e.target.value)} />
        </Field>
        <Field label="编辑反馈" className="sm:col-span-2">
          <Textarea
            value={editorFeedback}
            onChange={(e) => setEditorFeedback(e.target.value)}
            rows={3}
          />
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
        <Button type="submit">{initial ? "保存" : "创建投稿记录"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
