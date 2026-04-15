"use client";

import { useMemo, useState } from "react";
import type { BoardSnapshot, Task } from "@/lib/task-board/models";
import { Column } from "./column";
import { CreateTaskForm } from "./create-task-form";

interface BoardProps {
  initialSnapshot: BoardSnapshot;
}

interface ApiErrorPayload {
  error?: string;
}

const DEFAULT_ERROR = "操作失败，请稍后重试。";

function createErrorMessage(message?: string): Error {
  return new Error(message || DEFAULT_ERROR);
}

function reorderInColumn(tasks: Task[], taskId: string, targetIndex: number): Task[] {
  const movingIndex = tasks.findIndex((task) => task.id === taskId);
  if (movingIndex < 0) {
    return tasks;
  }

  const cloned = [...tasks];
  const [moving] = cloned.splice(movingIndex, 1);
  const boundedIndex = Math.max(0, Math.min(targetIndex, cloned.length));
  cloned.splice(boundedIndex, 0, moving);
  return cloned.map((task, index) => ({
    ...task,
    position: index,
  }));
}

function replaceColumnTasks(
  snapshot: BoardSnapshot,
  columnId: string,
  tasks: Task[]
): BoardSnapshot {
  return {
    ...snapshot,
    columns: snapshot.columns.map((entry) =>
      entry.column.id === columnId ? { ...entry, tasks } : entry
    ),
  };
}

export function Board({ initialSnapshot }: BoardProps) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [message, setMessage] = useState<string | null>(null);
  const boardId = snapshot.board.id;

  const columns = useMemo(
    () => snapshot.columns.map((entry) => entry.column),
    [snapshot.columns]
  );

  async function safeJson(response: Response): Promise<ApiErrorPayload> {
    try {
      return (await response.json()) as ApiErrorPayload;
    } catch {
      return {};
    }
  }

  async function refreshBoard() {
    const response = await fetch("/api/tasks", { cache: "no-store" });
    const payload = await safeJson(response);
    if (!response.ok) {
      throw createErrorMessage(payload.error);
    }
    setSnapshot(payload as unknown as BoardSnapshot);
  }

  async function handleCreateTask(payload: {
    title: string;
    description: string;
    statusColumnId: string;
  }) {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        boardId,
        title: payload.title,
        description: payload.description || null,
        statusColumnId: payload.statusColumnId,
      }),
    });
    const body = await safeJson(response);
    if (!response.ok) {
      throw createErrorMessage(body.error);
    }
    setMessage("任务创建成功");
    await refreshBoard();
  }

  async function handleDropAtIndex(params: {
    toStatusColumnId: string;
    toIndex: number;
    payload: { taskId: string; fromStatusColumnId: string };
  }) {
    const { toStatusColumnId, toIndex, payload } = params;
    const beforeSnapshot = snapshot;
    setMessage(null);

    if (payload.fromStatusColumnId === toStatusColumnId) {
      const targetColumn = snapshot.columns.find(
        (entry) => entry.column.id === toStatusColumnId
      );
      if (!targetColumn) {
        return;
      }

      const optimisticallyReordered = reorderInColumn(
        targetColumn.tasks,
        payload.taskId,
        toIndex
      );
      setSnapshot(replaceColumnTasks(snapshot, toStatusColumnId, optimisticallyReordered));

      const response = await fetch("/api/tasks/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardId,
          statusColumnId: toStatusColumnId,
          orderedTaskIds: optimisticallyReordered.map((task) => task.id),
        }),
      });
      const body = await safeJson(response);
      if (!response.ok) {
        setSnapshot(beforeSnapshot);
        setMessage(body.error || DEFAULT_ERROR);
        return;
      }
      setMessage("排序已更新");
      await refreshBoard();
      return;
    }

    const response = await fetch("/api/tasks/transition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskId: payload.taskId,
        toStatusColumnId,
      }),
    });
    const body = await safeJson(response);
    if (!response.ok) {
      setSnapshot(beforeSnapshot);
      setMessage(body.error || DEFAULT_ERROR);
      return;
    }
    setMessage("状态流转已更新");
    await refreshBoard();
  }

  return (
    <main className="task-board-page">
      <section className="task-board-header">
        <h1>{snapshot.board.name}</h1>
        <p>创建任务、拖拽排序并在状态列间流转。</p>
      </section>

      <CreateTaskForm columns={columns} onSubmit={handleCreateTask} />

      {message ? <p className="board-message">{message}</p> : null}

      <section className="task-board-columns">
        {snapshot.columns.map(({ column, tasks }) => (
          <Column
            key={column.id}
            column={column}
            tasks={tasks}
            onTaskDragStart={() => setMessage(null)}
            onDropAtIndex={handleDropAtIndex}
          />
        ))}
      </section>
    </main>
  );
}
