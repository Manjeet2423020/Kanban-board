import { useState } from "react";
import { useAppDispatch } from "../../app/hooks";
import { addBoard } from "../../features/boards/boardSlice";

export const Board = () => {
  // useRef ki jagah useState ka use karenge taaki input clear kar sakein
  const [boardName, setBoardName] = useState("");
  const dispatch = useAppDispatch();

  // Form submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Browser ke reload behavior ko block karne ke liye
    if (!boardName.trim()) return; // Khaali name add na ho sake

    dispatch(addBoard({ name: boardName.trim() }));
    setBoardName(""); // Naya board add hote hi inbox (input box) empty ho jayega!
  };

  return (
    <div className="p-4 border-t border-gray-200 bg-gray-50/70">
      <form onSubmit={handleSubmit} className="space-y-2">
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
          Create New Board
        </label>
        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
            placeholder="Board name (e.g. Work)..."
            value={boardName} // Controlled input binding
            onChange={(e) => setBoardName(e.target.value)}
            type="text"
          />
          <button
            type="submit"
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm hover:shadow transition-all cursor-pointer flex items-center justify-center"
          >
            +
          </button>
        </div>
      </form>
    </div>
  );
};
