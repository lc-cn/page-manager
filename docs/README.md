# Page Manager 文档

面向**集成宿主**与**插件作者**的说明与约定。仓库根目录 [README](../README.md) 提供概览与快速上手；此处为分主题深入阅读。

| 文档 | 说明 |
|------|------|
| [快速开始](./getting-started.md) | 环境、安装、本地开发、生产预览 |
| [核心概念](./concepts.md) | 服务端 / 浏览器分工、数据流、包职责 |
| [宿主集成（Koa）](./host-integration.md) | `PageManager`、`addEntry`、`clientPackageRoot`、监听与 Farm |
| [插件开发](./plugins.md) | 浏览器 `register`、服务端 `register`、权限与 React 同构 |
| [HTTP 与路径](./api-surface.md) | 常用 API 路径、环境变量、代理 |
| [生产部署](./production.md) | 构建顺序、静态资源、注意事项 |
| [安全与鉴权](./security.md) | `ctx.state.user`、权限字段、上线前检查 |

若你首次接触，建议顺序：**快速开始 → 核心概念 → 宿主集成**；写插件时再读 **插件开发** 与 **HTTP 与路径**。
