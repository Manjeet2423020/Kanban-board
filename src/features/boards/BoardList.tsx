import { useState } from "react";
import { useAppSelector, useAppDispatch } from "../../app/hooks";
import { setActiveBoard, deleteBoard, updateBoardName, addBoard } from "./boardSlice";
import { FiEdit3 } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";

export const BoardList = () => {
  const boards = useAppSelector((state) => state.boards.boards);
  const activeBoardId = useAppSelector((state) => state.boards.activeBoardId);
  const dispatch = useAppDispatch();

  // Inline rename hooks
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [tempName, setTempName] = useState("");

  // New Board creation inline states
  const [isCreating, setIsCreating] = useState(false);
  const [newBoardName, setNewBoardName] = useState("");

  const handleSaveRename = (boardId: string) => {
    if (tempName.trim()) {
      dispatch(updateBoardName({ boardId, name: tempName.trim() }));
    }
    setEditingBoardId(null);
  };

  const handleStartRename = (
    e: React.MouseEvent,
    boardId: string,
    currentName: string,
  ) => {
    e.stopPropagation();
    setEditingBoardId(boardId);
    setTempName(currentName);
  };

  const handleDeleteBoard = (e: React.MouseEvent, boardId: string) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this board?")) {
      dispatch(deleteBoard(boardId));
    }
  };

  const handleSaveNewBoard = () => {
    if (newBoardName.trim()) {
      dispatch(addBoard({ name: newBoardName.trim() }));
    }
    setNewBoardName("");
    setIsCreating(false);
  };

  return (
    <div className="p-4">
      <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
        Boards ({boards.length})
      </h2>

      <div className="space-y-1.5">
        {boards.length === 0 ? (
          <p className="text-xs text-gray-400 italic">
            No boards yet. Create one below!
          </p>
        ) : (
          boards.map((board) => {
            const isActive = board.id === activeBoardId;
            const isEditing = board.id === editingBoardId;

            return (
              <div key={board.id} className="relative group">
                {isEditing ? (
                  <div className="flex items-center gap-1 p-1">
                    <input
                      type="text"
                      className="flex-1 px-2.5 py-1 text-xs text-blue-400 border-b bg-white focus:outline-none font-medium"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveRename(board.id);
                        if (e.key === "Escape") setEditingBoardId(null);
                      }}
                      onBlur={() => handleSaveRename(board.id)}
                      autoFocus
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => dispatch(setActiveBoard(board.id))}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-between cursor-pointer ${isActive
                        ? "bg-blue-50 text-blue-400"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="truncate">{board.name}</span>
                    </div>

                    {/* Actions Panel on Hover */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span
                        onClick={(e) =>
                          handleStartRename(e, board.id, board.name)
                        }
                        className={`text-sm p-1 rounded hover:bg-black/10 transition-all cursor-pointer ${isActive ? "hover:bg-white/20 " : "text-gray-400 hover:text-blue-600"}`}
                        title="Rename Board"
                      >
                        <FiEdit3 size={13} />
                      </span>
                      <span
                        onClick={(e) => handleDeleteBoard(e, board.id)}
                        className={`text-sm p-1 rounded hover:bg-black/10 transition-all cursor-pointer ${isActive ? "hover:bg-white/20 text-red-500" : "text-gray-400 hover:text-red-500"}`}
                        title="Delete Board"
                      >
                        <RiDeleteBinLine size={13} />
                      </span>
                    </div>
                  </button>
                )}
              </div>
            );
          })
        )}

        {/* ⚡ Inline Create New Board Button */}
        {isCreating ? (
          <div className="flex items-center gap-1 p-1 mt-2">
            <input
              type="text"
              placeholder="Board name..."
              className="flex-1 px-2.5 py-1 text-xs border border-blue-500 bg-white rounded-lg focus:outline-none font-medium"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveNewBoard();
                if (e.key === "Escape") setIsCreating(false);
              }}
              onBlur={handleSaveNewBoard}
              autoFocus
            />
          </div>
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            className="w-full text-left px-3 py-2 mt-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer text-gray-500 hover:bg-gray-100 hover:text-gray-800 border border-dashed border-gray-200 bg-transparent"
          >
            <span>+</span> New board
          </button>
        )}
      </div>
    </div>
  );
};
