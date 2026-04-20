import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@page-manager/core";

export function AccessDeniedPage() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center py-12">
      <Card className="w-full max-w-md border-amber-200/80 bg-white text-center shadow-lg shadow-amber-900/[0.06]">
        <CardHeader className="space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-lg font-bold text-amber-600">
            !
          </div>
          <CardTitle className="text-xl font-semibold">无权访问</CardTitle>
          <CardDescription className="text-sm">当前账号不具备查看该页所需权限，请联系管理员。</CardDescription>
        </CardHeader>
        <CardContent className="text-xs leading-relaxed text-zinc-500">
          若使用插件级权限，请确认服务端 <code className="rounded bg-zinc-100 px-1 font-mono">requiredPermissions</code> 与登录态一致。
        </CardContent>
      </Card>
    </div>
  );
}
