import { Board } from "@/components/task-board/board";
import { taskBoardRepository } from "@/lib/task-board/repository";

export default function Home() {
  const initialSnapshot = taskBoardRepository.getBoardSnapshot(
    taskBoardRepository.getDefaultBoardId()
  );

  return (
    <div className="app-shell">
      <Board initialSnapshot={initialSnapshot} />
    </div>
  );
}
