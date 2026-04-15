"use client";

import { FormEvent, useState } from "react";
import type { StatusColumn } from "@/lib/task-board/models";

interface CreateTaskFormProps {
  columns: StatusColumn[];
  onSubmit: (payload: {
    title: string;
    description: string;
    statusColumnId: string;
  }) => Promise<void>;
}

export function CreateTaskForm({ columns, onSubmit }: CreateTaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [statusColumnId, setStatusColumnId] = useState(columns[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("标题是必填项");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        statusColumnId,
      });
      setTitle("");
      setDescription("");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "创建任务失败，请稍后重试"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="create-task-form" onSubmit={handleSubmit}>
      <label className="form-field">
        <span>任务标题</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="例如：整理需求评审"
          maxLength={120}
        />
      </label>
      <label className="form-field">
        <span>任务描述（可选）</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="补充上下文或交付说明"
          maxLength={2000}
        />
      </label>
      <label className="form-field">
        <span>默认状态列</span>
        <select
          value={statusColumnId}
          onChange={(event) => setStatusColumnId(event.target.value)}
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.name}
            </option>
          ))}
        </select>
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" disabled={submitting}>
        {submitting ? "创建中..." : "创建任务"}
      </button>
    </form>
  );
}
