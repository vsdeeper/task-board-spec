"use client";

import type { Task } from "@/lib/task-board/models";

interface TaskCardProps {
  task: Task;
  onDragStart: (task: Task) => void;
}

export function TaskCard({ task, onDragStart }: TaskCardProps) {
  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(
          "application/json",
          JSON.stringify({
            taskId: task.id,
            fromStatusColumnId: task.statusColumnId,
          })
        );
        event.dataTransfer.effectAllowed = "move";
        onDragStart(task);
      }}
      className="task-card"
      data-task-id={task.id}
    >
      <h3 className="task-title">{task.title}</h3>
      {task.description ? <p className="task-description">{task.description}</p> : null}
      <div className="task-meta">
        <span>{task.statusColumnId}</span>
        <span>#{task.position + 1}</span>
      </div>
    </article>
  );
}
