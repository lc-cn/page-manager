import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@page-manager/core";

export function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">控制台</h1>
        <p className="mt-1 text-sm text-zinc-500">欢迎回来，这是你的工作台总览。</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {["扩展", "路由", "工具"].map((label) => (
          <Card
            key={label}
            className="border-zinc-200/80 bg-white/80 shadow-sm shadow-zinc-900/[0.02] backdrop-blur-sm transition-shadow hover:shadow-md"
          >
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                {label}
              </CardDescription>
              <CardTitle className="text-lg font-semibold text-zinc-900">—</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs leading-relaxed text-zinc-500">由插件注册后在此展示数据与快捷入口。</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-zinc-200/80 bg-white shadow-sm shadow-zinc-900/[0.02]">
        <CardHeader>
          <CardTitle className="text-base font-semibold">开始使用</CardTitle>
          <CardDescription>通过 PageManager 注册路由与工具，即可在侧栏与顶栏出现对应入口。</CardDescription>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-zinc-600">
          当前为默认壳样式：深色侧栏 + 浅色内容区，贴近常见中后台产品布局。宿主可在插件中调用 <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">defineSidebar</code> 等 API 覆盖。
        </CardContent>
      </Card>
    </div>
  );
}
