# task-board-spec

本仓库的主要目的是**练习 [Spec Kit](https://github.com/github/spec-kit)（spec-kit）的工作流**：从需求描述出发，依次产出规格说明、计划、任务拆分等产物，再按需落到实现。仓库里的示例功能（任务看板）是为走通这套流程而搭的载体，而非面向生产的产品。

## 与本项目相关的 Spec Kit 内容

| 位置                             | 说明                                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| `.specify/`                      | Spec Kit 的配置、脚本与模板（如 constitution、plan、spec、tasks 等模板）                     |
| `.cursor/skills/`                | 与 Spec Kit 命令对应的 Cursor 技能说明，便于在编辑器里按步骤执行                             |
| `specs/001-task-board-workflow/` | 当前示例特性的设计产物：`spec.md`、`plan.md`、`tasks.md`、数据模型、OpenAPI 契约、快速开始等 |

若你也在学习 spec-kit，建议从 `specs/` 下的文档读起，再对照 `.specify/templates/` 理解各阶段模板长什么样。

## 本地运行（Next.js 应用）

项目基于 [Next.js](https://nextjs.org)（`create-next-app` 脚手架）。安装依赖后启动开发服务器：

```bash
pnpm install
pnpm dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。修改 `app/page.tsx` 等源码会热更新。

构建与检查：

```bash
pnpm build
pnpm lint
```

## 延伸阅读

- [Next.js 文档](https://nextjs.org/docs)
- [Spec Kit](https://github.com/github/spec-kit) — 规格驱动开发的工具与约定
