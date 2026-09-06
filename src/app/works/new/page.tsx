"use client";

import { WorkForm } from "@/components/forms/work-form";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function NewWorkPage() {
  const { hydrated } = useData();
  if (!hydrated) return <LoadingScreen />;
  return (
    <div>
      <PageHeader title="新增作品" description="先记下篇名。正文请仍保存在你自己的文件夹里。" />
      <WorkForm />
    </div>
  );
}
