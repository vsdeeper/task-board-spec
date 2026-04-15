import { NextRequest } from "next/server";
import { ok, failure } from "../_shared";
import { taskBoardRepository } from "@/lib/task-board/repository";
import { validateReorderPayload } from "@/lib/task-board/validators";

export async function POST(request: NextRequest) {
  try {
    const payload = validateReorderPayload(await request.json());
    const tasks = taskBoardRepository.reorderTasks(payload);
    return ok({ tasks });
  } catch (error) {
    return failure(error);
  }
}
