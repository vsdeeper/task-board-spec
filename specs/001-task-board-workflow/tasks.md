# Tasks: 任务看板流程管理

**Input**: Design documents from `/specs/001-task-board-workflow/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: 本特性未要求 TDD 或自动化测试先行，当前任务以实现与手工验收为主。
**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- 每条任务包含明确文件路径，便于直接执行

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 为任务看板功能准备目录结构、类型定义和基础页面骨架

- [X] T001 Create task-board source directories in `components/task-board/`, `lib/task-board/`, and `app/api/tasks/`
- [X] T002 Create feature barrel/type exports in `lib/task-board/models.ts`
- [X] T003 [P] Create validation helper skeleton for task payloads in `lib/task-board/validators.ts`
- [X] T004 [P] Create in-memory repository skeleton and seed board data in `lib/task-board/repository.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 完成所有用户故事共享的核心能力（数据模型、仓储原子更新、API 基础错误处理）

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Implement `Board`, `StatusColumn`, `Task`, and `TaskTransitionRecord` domain types in `lib/task-board/models.ts`
- [X] T006 Implement create/list/update repository primitives with atomic mutation guards in `lib/task-board/repository.ts`
- [X] T007 [P] Implement shared request validation and error mapping utilities in `lib/task-board/validators.ts`
- [X] T008 Implement task list/read API endpoint in `app/api/tasks/route.ts`
- [X] T009 Implement unified API error response helper for task routes in `app/api/tasks/_shared.ts`
- [X] T010 Wire task board page container and data fetch boundary in `app/page.tsx`

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - 创建并查看任务 (Priority: P1) 🎯 MVP

**Goal**: 用户可创建任务，并在看板中立即看到创建结果（含校验提示）

**Independent Test**: 在默认状态列创建任务后卡片立即可见；缺少标题时被阻止并提示

### Implementation for User Story 1

- [X] T011 [P] [US1] Implement create-task API contract handling in `app/api/tasks/route.ts`
- [X] T012 [P] [US1] Implement create-task repository operation with append-to-end position logic in `lib/task-board/repository.ts`
- [X] T013 [P] [US1] Implement create-task input validation rules in `lib/task-board/validators.ts`
- [X] T014 [US1] Build task creation form component in `components/task-board/create-task-form.tsx`
- [X] T015 [US1] Build task card presentation component in `components/task-board/task-card.tsx`
- [X] T016 [US1] Build board and column rendering components for created tasks in `components/task-board/board.tsx` and `components/task-board/column.tsx`
- [X] T017 [US1] Integrate create form with board refresh flow in `app/page.tsx`

**Checkpoint**: User Story 1 should be fully functional and independently testable

---

## Phase 4: User Story 2 - 拖拽排序任务 (Priority: P2)

**Goal**: 用户可在同一状态列内拖拽调整任务顺序并持久化

**Independent Test**: 同列拖拽后顺序立即变化，刷新页面后顺序不变

### Implementation for User Story 2

- [X] T018 [P] [US2] Implement reorder API endpoint contract in `app/api/tasks/reorder/route.ts`
- [X] T019 [P] [US2] Implement repository reorder operation with contiguous `position` rewrite in `lib/task-board/repository.ts`
- [X] T020 [P] [US2] Implement reorder request validation in `lib/task-board/validators.ts`
- [X] T021 [US2] Implement HTML5 drag-and-drop interactions for same-column reorder in `components/task-board/column.tsx`
- [X] T022 [US2] Update board state synchronization for reorder success/failure rollback in `components/task-board/board.tsx`
- [X] T023 [US2] Persist and reload reordered task list through page data refresh in `app/page.tsx`

**Checkpoint**: User Stories 1 and 2 are independently testable

---

## Phase 5: User Story 3 - 状态流转任务 (Priority: P3)

**Goal**: 用户可将任务在状态列之间移动并记录流转

**Independent Test**: 跨列移动后任务从原列消失并出现在目标列，刷新后状态保持一致

### Implementation for User Story 3

- [X] T024 [P] [US3] Implement transition API endpoint contract in `app/api/tasks/transition/route.ts`
- [X] T025 [P] [US3] Implement repository cross-column move and transition record append in `lib/task-board/repository.ts`
- [X] T026 [P] [US3] Implement transition request validation and invalid-target rejection in `lib/task-board/validators.ts`
- [X] T027 [US3] Extend drag-and-drop handling to support cross-column status move in `components/task-board/board.tsx` and `components/task-board/column.tsx`
- [X] T028 [US3] Reflect latest status and transition feedback on task cards in `components/task-board/task-card.tsx`
- [X] T029 [US3] Integrate transition failure recovery messaging in `app/page.tsx`

**Checkpoint**: All user stories are independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 提升整体稳定性、文档一致性与交付可验证性

- [X] T030 [P] Align API response examples with implemented behavior in `specs/001-task-board-workflow/contracts/task-board.openapi.yaml`
- [X] T031 [P] Update manual validation steps for final UX in `specs/001-task-board-workflow/quickstart.md`
- [X] T032 Improve edge-case handling messages for empty columns, invalid drops, and stale updates in `components/task-board/board.tsx`
- [X] T033 Run end-to-end manual verification and record outcomes in `specs/001-task-board-workflow/research.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: 无依赖，可立即开始
- **Phase 2 (Foundational)**: 依赖 Phase 1，且阻塞全部用户故事
- **Phase 3-5 (User Stories)**: 依赖 Phase 2；按优先级建议 P1 -> P2 -> P3
- **Phase 6 (Polish)**: 依赖目标用户故事完成

### User Story Dependencies

- **US1 (P1)**: 仅依赖 Foundational，完成后即可作为 MVP 交付
- **US2 (P2)**: 依赖 Foundational 与 US1 的看板渲染基础
- **US3 (P3)**: 依赖 Foundational 与拖拽基础能力（US2）

### Parallel Opportunities

- Setup 中 `T003`, `T004` 可并行
- Foundational 中 `T007` 与 `T008` 可并行（在 `T005`/`T006` 后）
- US1 中 `T011`, `T012`, `T013` 可并行
- US2 中 `T018`, `T019`, `T020` 可并行
- US3 中 `T024`, `T025`, `T026` 可并行
- Polish 中 `T030`, `T031` 可并行

---

## Parallel Example: User Story 2

```bash
Task T018: "Implement reorder API endpoint contract in app/api/tasks/reorder/route.ts"
Task T019: "Implement repository reorder operation in lib/task-board/repository.ts"
Task T020: "Implement reorder request validation in lib/task-board/validators.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1 + Phase 2
2. 完成 Phase 3 (US1)
3. 按 `quickstart.md` 验证任务创建与展示
4. 演示并收集反馈

### Incremental Delivery

1. MVP: US1（创建并查看任务）
2. Iteration 2: US2（同列拖拽排序）
3. Iteration 3: US3（跨列状态流转）
4. Final: Polish 与文档/契约收口

### Parallel Team Strategy

1. 全员先完成 Phase 1-2
2. 一人主导 US1，另一人并行准备 US2 API/仓储任务
3. US2 完成后并行推进 US3 API 与交互层
4. 最后集中执行 Polish 与手工回归

---

## Notes

- 所有任务均遵循 `- [ ] Txxx [P?] [US?] 描述 + 路径` 格式
- 用户故事阶段任务全部带 `[US1]/[US2]/[US3]` 标签
- 当前未包含自动化测试任务（spec 未要求）
- 建议按每个 checkpoint 执行一次 `quickstart.md` 验证

## Requirement Coverage (FR -> Task IDs)

- `FR-001` -> `T011`, `T012`, `T014`
- `FR-002` -> `T015`, `T016`, `T017`
- `FR-003` -> `T013`, `T014`
- `FR-004` -> `T018`, `T019`, `T021`, `T022`
- `FR-005` -> `T019`, `T023`
- `FR-006` -> `T024`, `T025`, `T027`
- `FR-007` -> `T025`, `T028`
- `FR-008` -> `T022`, `T029`, `T032`
