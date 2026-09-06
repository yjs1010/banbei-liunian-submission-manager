import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="font-heading text-2xl">没有这一页</p>
      <p className="mt-2 text-sm text-muted-foreground">路径可能写错了，或记录已被删除。</p>
      <Link href="/" className="mt-6 inline-block text-sm hover:underline">
        回到首页
      </Link>
    </div>
  );
}
