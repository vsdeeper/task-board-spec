import { NextRequest } from "next/server";
import { ok, failure } from "../_shared";
import { taskBoardRepository } from "@/lib/task-board/repository";
import { validateTransitionPayload } from "@/lib/task-board/validators";

export async function POST(request: NextRequest) {
  try {
    const payload = validateTransitionPayload(await request.json());
    const task = taskBoardRepository.transitionTask(payload);
    return ok(task);
  } catch (error) {
    return failure(error);
  }
}
