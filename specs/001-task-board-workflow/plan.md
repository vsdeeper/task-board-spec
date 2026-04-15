# Implementation Plan: 任务看板流程管理

**Branch**: `001-task-board-workflow` | **Date**: 2026-04-14 | **Spec**: `specs/001-task-board-workflow/spec.md`
**Input**: Feature specification from `specs/001-task-board-workflow/spec.md`

## Summary

交付一个任务看板 MVP，覆盖任务创建、同列拖拽排序、跨列状态流转三条核心路径。方案基于现有 Next.js 单体 Web 应用，先实现最小可用数据模型与 API 契约，再完成可交互看板 UI 和持久化更新流程，确保排序与状态变更在重载后仍一致。

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+  
**Primary Dependencies**: Next.js 16.2.3, React 19.2.4, React DOM 19.2.4  
**Storage**: N/A (v1 使用进程内存存储，后续可替换为数据库)  
**Testing**: 手工验收测试（基于 `quickstart.md`），后续可扩展为 Playwright + Vitest  
**Target Platform**: 现代桌面浏览器（Chrome, Edge, Firefox 最近两个大版本）  
**Project Type**: Web application (single Next.js app)  
**Performance Goals**: 95% 的拖拽或状态移动交互在 2 秒内完成并反馈结果  
**Constraints**: 不引入额外后端服务；保持现有项目结构；失败操作需可恢复且不出现任务重复/丢失  
**Scale/Scope**: 单团队看板；预计 3-8 个状态列；每列最多约 200 条任务

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

依据 `.specify/memory/constitution.md` (v1.0.0) 执行门禁检查，结果如下：

- **I. Traceability First**: 通过。`spec.md` 的 FR 已在 `tasks.md` 中建立映射（Requirement Coverage），并由 `plan.md` 约束实现路径。
- **II. Recoverable Interactions**: 通过。计划约束已要求失败可恢复且不出现任务重复或丢失；相关实现任务已覆盖失败反馈与回滚。
- **III. Deterministic Task Planning**: 通过。当前 feature 仅保留单一 canonical `tasks.md`，任务 ID 唯一且执行顺序明确。
- **IV. Acceptance Before Implementation**: 通过。每个用户故事均定义 Independent Test，并通过 `quickstart.md` 进行可复现手工验收。
- **V. Spec-Driven Scope Control**: 通过。范围限定在任务创建、同列排序、跨列流转三条路径，未引入越界能力。

**Post-Design Re-check**: Phase 1 产物（`research.md`、`data-model.md`、`contracts/`、`quickstart.md`）与上述原则一致，继续通过。

## Project Structure

### Documentation (this feature)

```text
specs/001-task-board-workflow/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── task-board.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
app/
├── layout.tsx
├── page.tsx
└── globals.css

app/api/
└── tasks/
    ├── _shared.ts
    ├── route.ts
    ├── reorder/route.ts
    └── transition/route.ts

lib/
└── task-board/
    ├── http.ts
    ├── models.ts
    ├── repository.ts
    └── validators.ts

components/
└── task-board/
    ├── board.tsx
    ├── column.tsx
    ├── task-card.tsx
    └── create-task-form.tsx
```

**Structure Decision**: 使用单一 Next.js Web 应用结构，在 `app/` 内提供页面与 API 路由，领域模型和存储抽象放在 `lib/task-board/`，看板交互组件放在 `components/task-board/`，以最小改动支持后续演进。

## Complexity Tracking

无已知宪法违规项，无需额外复杂度豁免。
