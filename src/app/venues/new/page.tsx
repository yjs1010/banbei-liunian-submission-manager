"use client";

import { VenueForm } from "@/components/forms/venue-form";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function NewVenuePage() {
  const { hydrated } = useData();
  if (!hydrated) return <LoadingScreen />;
  return (
    <div>
      <PageHeader
        title="新增期刊/平台"
        description="邮箱、入口和规则可能变化，请同时填写核验日期与来源。"
      />
      <VenueForm />
    </div>
  );
}
