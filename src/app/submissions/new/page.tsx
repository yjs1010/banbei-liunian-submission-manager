"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SubmissionForm } from "@/components/forms/submission-form";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

function Inner() {
  const { hydrated } = useData();
  const params = useSearchParams();
  const workId = params.get("workId") ?? undefined;
  if (!hydrated) return <LoadingScreen />;
  return (
    <div>
      <PageHeader
        title="新增投稿"
        description="选择作品和期刊/平台。等待天数会按投稿日期自动计算。"
      />
      <SubmissionForm presetWorkId={workId} />
    </div>
  );
}

export default function NewSubmissionPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Inner />
    </Suspense>
  );
}
