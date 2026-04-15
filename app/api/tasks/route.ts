import { NextRequest } from "next/server";
import { ok, failure } from "./_shared";
import { taskBoardRepository } from "@/lib/task-board/repository";
import { validateCreateTaskPayload } from "@/lib/task-board/validators";

export async function GET() {
  try {
    const boardId = taskBoardRepository.getDefaultBoardId();
    return ok(taskBoardRepository.getBoardSnapshot(boardId));
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = validateCreateTaskPayload(await request.json());
    const task = taskBoardRepository.createTask(payload);
    return ok(task, { status: 201 });
  } catch (error) {
    return failure(error);
  }
}
