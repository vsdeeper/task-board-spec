export type TaskId = string;
export type ColumnId = string;
export type BoardId = string;

export interface Task {
  id: TaskId;
  boardId: BoardId;
  title: string;
  description: string | null;
  statusColumnId: ColumnId;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface StatusColumn {
  id: ColumnId;
  boardId: BoardId;
  name: string;
  order: number;
  isTerminal: boolean;
}

export interface TaskTransitionRecord {
  id: string;
  taskId: TaskId;
  fromStatusColumnId: ColumnId;
  toStatusColumnId: ColumnId;
  changedAt: string;
  changedBy: string | null;
}

export interface Board {
  id: BoardId;
  name: string;
  columns: StatusColumn[];
}

export interface BoardSnapshot {
  board: Board;
  columns: Array<{
    column: StatusColumn;
    tasks: Task[];
  }>;
}

export interface CreateTaskInput {
  boardId: BoardId;
  title: string;
  description?: string | null;
  statusColumnId: ColumnId;
}

export interface ReorderTasksInput {
  boardId: BoardId;
  statusColumnId: ColumnId;
  orderedTaskIds: TaskId[];
}

export interface TransitionTaskInput {
  taskId: TaskId;
  toStatusColumnId: ColumnId;
  changedBy?: string | null;
}
