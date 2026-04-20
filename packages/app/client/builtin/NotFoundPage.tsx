import * as React from "react";
import { Link } from "react-router-dom";
import { cn, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@page-manager/core";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";

const dashboardPath = `${DEFAULT_PAGE_MANAGER_BASE_PATH}/dashboard`;

const linkBtn =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center py-12">
      <Card className="w-full max-w-md border-zinc-200/80 bg-white text-center shadow-lg shadow-zinc-900/[0.06]">
        <CardHeader className="space-y-2 pb-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-2xl font-bold text-zinc-400">
            404
          </div>
          <CardTitle className="text-xl font-semibold">页面不存在</CardTitle>
          <CardDescription className="text-sm">请检查地址是否正确，或从侧栏选择已有菜单。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to={dashboardPath}
            className={cn(linkBtn, "bg-slate-900 text-white hover:bg-slate-800")}
          >
            返回控制台
          </Link>
          <Link
            to={DEFAULT_PAGE_MANAGER_BASE_PATH}
            className={cn(linkBtn, "bg-slate-100 text-slate-900 hover:bg-slate-200")}
          >
            回到根路径
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
