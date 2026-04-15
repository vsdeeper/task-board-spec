import { badRequest, notFound } from "./http";
import type {
  Board,
  BoardSnapshot,
  CreateTaskInput,
  ReorderTasksInput,
  StatusColumn,
  Task,
  TaskTransitionRecord,
  TransitionTaskInput,
} from "./models";

const DEFAULT_BOARD_ID = "board-1";
const nowIso = () => new Date().toISOString();

function clone<T>(value: T): T {
  return structuredClone(value);
}

class TaskBoardRepository {
  private board: Board = {
    id: DEFAULT_BOARD_ID,
    name: "团队任务看板",
    columns: [
      {
        id: "todo",
        boardId: DEFAULT_BOARD_ID,
        name: "待处理",
        order: 0,
        isTerminal: false,
      },
      {
        id: "in-progress",
        boardId: DEFAULT_BOARD_ID,
        name: "进行中",
        order: 1,
        isTerminal: false,
      },
      {
        id: "done",
        boardId: DEFAULT_BOARD_ID,
        name: "已完成",
        order: 2,
        isTerminal: true,
      },
    ],
  };

  private tasks: Task[] = [];
  private transitions: TaskTransitionRecord[] = [];
  private taskCounter = 0;
  private transitionCounter = 0;

  getDefaultBoardId(): string {
    return this.board.id;
  }

  getBoardSnapshot(boardId: string): BoardSnapshot {
    this.assertBoard(boardId);
    const columns = this.sortedColumns().map((column) => ({
      column,
      tasks: this.tasks
        .filter((task) => task.statusColumnId === column.id)
        .sort((a, b) => a.position - b.position),
    }));

    return clone({ board: this.board, columns });
  }

  createTask(input: CreateTaskInput): Task {
    this.assertBoard(input.boardId);
    this.assertColumn(input.statusColumnId, input.boardId);
    if (this.board.columns.length === 0) {
      throw badRequest("Board must contain at least one status column");
    }

    const nextPosition = this.tasks.filter(
      (task) => task.statusColumnId === input.statusColumnId
    ).length;
    const timestamp = nowIso();
    const task: Task = {
      id: `task-${++this.taskCounter}`,
      boardId: input.boardId,
      title: input.title,
      description: input.description ?? null,
      statusColumnId: input.statusColumnId,
      position: nextPosition,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.tasks.push(task);
    return clone(task);
  }

  reorderTasks(input: ReorderTasksInput): Task[] {
    this.assertBoard(input.boardId);
    this.assertColumn(input.statusColumnId, input.boardId);

    const existing = this.tasks
      .filter((task) => task.statusColumnId === input.statusColumnId)
      .sort((a, b) => a.position - b.position);
    if (existing.length !== input.orderedTaskIds.length) {
      throw badRequest("orderedTaskIds must include all tasks in target column");
    }

    const existingSet = new Set(existing.map((task) => task.id));
    for (const id of input.orderedTaskIds) {
      if (!existingSet.has(id)) {
        throw notFound(`Task ${id} does not belong to column ${input.statusColumnId}`);
      }
    }

    const timestamp = nowIso();
    input.orderedTaskIds.forEach((taskId, position) => {
      const task = this.tasks.find((entry) => entry.id === taskId);
      if (!task) {
        throw notFound(`Task ${taskId} not found`);
      }
      task.position = position;
      task.updatedAt = timestamp;
    });

    return this.tasks
      .filter((task) => task.statusColumnId === input.statusColumnId)
      .sort((a, b) => a.position - b.position)
      .map(clone);
  }

  transitionTask(input: TransitionTaskInput): Task {
    const task = this.tasks.find((entry) => entry.id === input.taskId);
    if (!task) {
      throw notFound(`Task ${input.taskId} not found`);
    }

    const toColumn = this.assertColumn(input.toStatusColumnId, task.boardId);
    const fromColumnId = task.statusColumnId;
    if (fromColumnId === toColumn.id) {
      return clone(task);
    }

    this.reindexColumn(fromColumnId, task.id);
    task.statusColumnId = toColumn.id;
    task.position = this.tasks.filter(
      (entry) => entry.statusColumnId === toColumn.id
    ).length;
    task.updatedAt = nowIso();

    this.transitions.push({
      id: `transition-${++this.transitionCounter}`,
      taskId: task.id,
      fromStatusColumnId: fromColumnId,
      toStatusColumnId: toColumn.id,
      changedAt: task.updatedAt,
      changedBy: input.changedBy ?? null,
    });

    return clone(task);
  }

  private sortedColumns(): StatusColumn[] {
    return [...this.board.columns].sort((a, b) => a.order - b.order);
  }

  private assertBoard(boardId: string): void {
    if (this.board.id !== boardId) {
      throw notFound(`Board ${boardId} not found`);
    }
  }

  private assertColumn(columnId: string, boardId: string): StatusColumn {
    const column = this.board.columns.find(
      (entry) => entry.id === columnId && entry.boardId === boardId
    );
    if (!column) {
      throw notFound(`Column ${columnId} not found`);
    }
    return column;
  }

  private reindexColumn(columnId: string, withoutTaskId: string): void {
    const columnTasks = this.tasks
      .filter((task) => task.statusColumnId === columnId && task.id !== withoutTaskId)
      .sort((a, b) => a.position - b.position);
    columnTasks.forEach((task, index) => {
      task.position = index;
      task.updatedAt = nowIso();
    });
  }
}

export const taskBoardRepository = new TaskBoardRepository();
