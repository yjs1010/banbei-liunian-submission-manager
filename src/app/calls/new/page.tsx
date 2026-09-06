"use client";

import { CallForm } from "@/components/forms/call-form";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function NewCallPage() {
  const { hydrated } = useData();
  if (!hydrated) return <LoadingScreen />;
  return (
    <div>
      <PageHeader title="新增征稿机会" />
      <CallForm />
    </div>
  );
}
