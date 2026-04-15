import { badRequest } from "./http";
import type {
  CreateTaskInput,
  ReorderTasksInput,
  TransitionTaskInput,
} from "./models";

function expectObject(value: unknown, name: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw badRequest(`${name} must be an object`);
  }

  return value as Record<string, unknown>;
}

function expectString(value: unknown, name: string): string {
  if (typeof value !== "string") {
    throw badRequest(`${name} must be a string`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw badRequest(`${name} is required`);
  }
  return trimmed;
}

export function validateCreateTaskPayload(payload: unknown): CreateTaskInput {
  const body = expectObject(payload, "create payload");
  const boardId = expectString(body.boardId, "boardId");
  const title = expectString(body.title, "title");
  const statusColumnId = expectString(body.statusColumnId, "statusColumnId");

  if (title.length > 120) {
    throw badRequest("title must be <= 120 chars");
  }

  let description: string | null = null;
  if (body.description !== undefined && body.description !== null) {
    description = expectString(body.description, "description");
    if (description.length > 2000) {
      throw badRequest("description must be <= 2000 chars");
    }
  }

  return { boardId, title, statusColumnId, description };
}

export function validateReorderPayload(payload: unknown): ReorderTasksInput {
  const body = expectObject(payload, "reorder payload");
  const boardId = expectString(body.boardId, "boardId");
  const statusColumnId = expectString(body.statusColumnId, "statusColumnId");

  if (!Array.isArray(body.orderedTaskIds) || body.orderedTaskIds.length === 0) {
    throw badRequest("orderedTaskIds must be a non-empty array");
  }

  const orderedTaskIds = body.orderedTaskIds.map((value, index) =>
    expectString(value, `orderedTaskIds[${index}]`)
  );
  const unique = new Set(orderedTaskIds);
  if (unique.size !== orderedTaskIds.length) {
    throw badRequest("orderedTaskIds contains duplicates");
  }

  return { boardId, statusColumnId, orderedTaskIds };
}

export function validateTransitionPayload(
  payload: unknown
): TransitionTaskInput {
  const body = expectObject(payload, "transition payload");
  const taskId = expectString(body.taskId, "taskId");
  const toStatusColumnId = expectString(body.toStatusColumnId, "toStatusColumnId");
  const changedBy =
    body.changedBy === undefined || body.changedBy === null
      ? null
      : expectString(body.changedBy, "changedBy");

  return { taskId, toStatusColumnId, changedBy };
}
