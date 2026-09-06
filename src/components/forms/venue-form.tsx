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
import { VENUE_TYPES, WORK_GENRES, type Venue, type WorkGenre } from "@/lib/types";

export function VenueForm({ initial }: { initial?: Venue }) {
  const { upsertVenue } = useData();
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState(initial?.type ?? "文学期刊");
  const [organizer, setOrganizer] = useState(initial?.organizer ?? "");
  const [positioning, setPositioning] = useState(initial?.positioning ?? "");
  const [suitableGenres, setSuitableGenres] = useState<WorkGenre[]>(
    initial?.suitableGenres ?? [],
  );
  const [wordCountRequirement, setWordCountRequirement] = useState(
    initial?.wordCountRequirement ?? "",
  );
  const [submissionMethod, setSubmissionMethod] = useState(
    initial?.submissionMethod ?? "邮箱",
  );
  const [email, setEmail] = useState(initial?.email ?? "");
  const [onlineUrl, setOnlineUrl] = useState(initial?.onlineUrl ?? "");
  const [wechatAccount, setWechatAccount] = useState(
    initial?.wechatAccount ?? "",
  );
  const [expectedReviewDays, setExpectedReviewDays] = useState(
    initial?.expectedReviewDays == null
      ? "30"
      : String(initial.expectedReviewDays),
  );
  const [allowsSimultaneous, setAllowsSimultaneous] = useState(
    initial?.allowsSimultaneous == null
      ? "unknown"
      : initial.allowsSimultaneous
        ? "yes"
        : "no",
  );
  const [rejectionRules, setRejectionRules] = useState(
    initial?.rejectionRules ?? "",
  );
  const [feeInfo, setFeeInfo] = useState(initial?.feeInfo ?? "");
  const [lastVerifiedAt, setLastVerifiedAt] = useState(
    initial?.lastVerifiedAt ?? todayISO(),
  );
  const [source, setSource] = useState(initial?.source ?? "");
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
      setError("请填写名称。");
      return;
    }
    const ts = nowISO();
    const venue: Venue = {
      id: initial?.id ?? createId("venue"),
      name: name.trim(),
      type,
      organizer,
      positioning,
      suitableGenres,
      wordCountRequirement,
      submissionMethod,
      email,
      onlineUrl,
      wechatAccount,
      expectedReviewDays:
        expectedReviewDays.trim() === "" ? null : Number(expectedReviewDays),
      allowsSimultaneous:
        allowsSimultaneous === "unknown"
          ? null
          : allowsSimultaneous === "yes",
      rejectionRules,
      feeInfo,
      lastVerifiedAt: lastVerifiedAt || null,
      source,
      notes,
      createdAt: initial?.createdAt ?? ts,
      updatedAt: ts,
      isSample: initial?.isSample ?? false,
    };
    upsertVenue(venue);
    router.push(`/venues/${venue.id}`);
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-5">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="名称" className="sm:col-span-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="类型">
          <NativeSelect
            value={type}
            onChange={(e) => setType(e.target.value as Venue["type"])}
          >
            {VENUE_TYPES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="主办方">
          <Input
            value={organizer}
            onChange={(e) => setOrganizer(e.target.value)}
          />
        </Field>
        <Field label="级别/定位" className="sm:col-span-2">
          <Input
            value={positioning}
            onChange={(e) => setPositioning(e.target.value)}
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
        <Field label="投稿邮箱">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="在线投稿地址">
          <Input
            value={onlineUrl}
            onChange={(e) => setOnlineUrl(e.target.value)}
          />
        </Field>
        <Field label="微信公众号">
          <Input
            value={wechatAccount}
            onChange={(e) => setWechatAccount(e.target.value)}
          />
        </Field>
        <Field label="预计审稿周期（天）">
          <Input
            type="number"
            min={0}
            value={expectedReviewDays}
            onChange={(e) => setExpectedReviewDays(e.target.value)}
          />
        </Field>
        <Field label="是否允许一稿多投">
          <NativeSelect
            value={allowsSimultaneous}
            onChange={(e) => setAllowsSimultaneous(e.target.value)}
          >
            <option value="unknown">不详</option>
            <option value="no">不允许</option>
            <option value="yes">允许</option>
          </NativeSelect>
        </Field>
        <Field
          label="最近核验日期"
          hint="投稿入口可能变化，核验后请更新日期"
        >
          <Input
            type="date"
            value={lastVerifiedAt}
            onChange={(e) => setLastVerifiedAt(e.target.value)}
          />
        </Field>
        <Field label="信息来源" hint="官网、征稿启事、朋友告知等">
          <Input value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
        <Field label="退稿/转投规则" className="sm:col-span-2">
          <Textarea
            value={rejectionRules}
            onChange={(e) => setRejectionRules(e.target.value)}
            rows={3}
          />
        </Field>
        <Field label="稿费信息" className="sm:col-span-2">
          <Textarea
            value={feeInfo}
            onChange={(e) => setFeeInfo(e.target.value)}
            rows={2}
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
        <Button type="submit">{initial ? "保存" : "创建"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
