# Data Model: 任务看板流程管理

## Board

- **Description**: 任务看板容器，聚合状态列与任务。
- **Fields**:
  - `id` (string, required)
  - `name` (string, required, 1-100)
  - `columns` (StatusColumn[], required, 至少 1 个)
- **Rules**:
  - 每个看板至少存在一个状态列，否则不可创建任务。

## StatusColumn

- **Description**: 看板中的状态列，表示任务阶段。
- **Fields**:
  - `id` (string, required)
  - `boardId` (string, required)
  - `name` (string, required, 1-50)
  - `order` (integer, required, >= 0)
  - `isTerminal` (boolean, required, default false)
- **Rules**:
  - 同一 `boardId` 下 `order` 唯一。
  - 同一 `boardId` 下 `name` 唯一。

## Task

- **Description**: 看板任务卡片。
- **Fields**:
  - `id` (string, required)
  - `boardId` (string, required)
  - `title` (string, required, 1-120)
  - `description` (string, optional, <= 2000)
  - `statusColumnId` (string, required)
  - `position` (integer, required, >= 0)
  - `createdAt` (datetime, required)
  - `updatedAt` (datetime, required)
- **Rules**:
  - 同一 `statusColumnId` 内 `position` 唯一且连续（0..n-1）。
  - 创建任务时默认插入到目标列末尾。
  - 更新状态后 `updatedAt` 必须刷新。

## TaskTransitionRecord

- **Description**: 任务状态流转审计记录。
- **Fields**:
  - `id` (string, required)
  - `taskId` (string, required)
  - `fromStatusColumnId` (string, required)
  - `toStatusColumnId` (string, required)
  - `changedAt` (datetime, required)
  - `changedBy` (string, optional)
- **Rules**:
  - 仅当状态实际变化时写入记录。

## Relationships

- `Board` 1 -> N `StatusColumn`
- `Board` 1 -> N `Task`
- `StatusColumn` 1 -> N `Task`
- `Task` 1 -> N `TaskTransitionRecord`

## State Transitions

- **Allowed**: 任意 `StatusColumn` -> 任意 `StatusColumn`（目标列必须存在于同一看板）
- **Rejected**:
  - 目标列不存在
  - 源任务不存在
  - 任务与目标列不在同一看板

## Validation Summary

- 任务创建必须校验 `title` 与 `statusColumnId`
- 拖拽重排必须校验目标 `position` 在可用范围内
- 状态流转必须校验 `from`/`to` 状态的合法性和一致性
