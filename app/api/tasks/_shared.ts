import { NextResponse } from "next/server";
import { HttpError, toErrorMessage } from "@/lib/task-board/http";

export function ok<T>(payload: T, init?: ResponseInit) {
  return NextResponse.json(payload, init);
}

export function failure(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      {
        error: error.message,
      },
      { status: error.status }
    );
  }

  return NextResponse.json(
    {
      error: toErrorMessage(error),
    },
    { status: 500 }
  );
}
