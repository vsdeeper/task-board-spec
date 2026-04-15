"use client";

import type { StatusColumn, Task } from "@/lib/task-board/models";
import { TaskCard } from "./task-card";

interface ColumnProps {
  column: StatusColumn;
  tasks: Task[];
  onTaskDragStart: (task: Task) => void;
  onDropAtIndex: (params: {
    toStatusColumnId: string;
    toIndex: number;
    payload: { taskId: string; fromStatusColumnId: string };
  }) => void;
}

function readPayload(event: React.DragEvent): { taskId: string; fromStatusColumnId: string } | null {
  try {
    return JSON.parse(event.dataTransfer.getData("application/json")) as {
      taskId: string;
      fromStatusColumnId: string;
    };
  } catch {
    return null;
  }
}

export function Column({ column, tasks, onTaskDragStart, onDropAtIndex }: ColumnProps) {
  const onDrop = (event: React.DragEvent, toIndex: number) => {
    event.preventDefault();
    const payload = readPayload(event);
    if (!payload) {
      return;
    }
    onDropAtIndex({
      toStatusColumnId: column.id,
      toIndex,
      payload,
    });
  };

  return (
    <section className="board-column">
      <header>
        <h2>{column.name}</h2>
        <span>{tasks.length}</span>
      </header>
      <div
        className="column-task-list"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => onDrop(event, tasks.length)}
      >
        {tasks.map((task, index) => (
          <div
            key={task.id}
            className="task-slot"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => onDrop(event, index)}
          >
            <TaskCard task={task} onDragStart={onTaskDragStart} />
          </div>
        ))}
        <div className="drop-zone drop-zone-end" />
      </div>
    </section>
  );
}
