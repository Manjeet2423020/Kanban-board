import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addColumn, toggleSidebar } from "../../features/boards/boardSlice";
import { Column } from "../column/Column";
import { LuMenu } from "react-icons/lu";
import { MdAdd } from "react-icons/md";

export const BoardContainer = () => {
  const boards = useAppSelector((state) => state.boards.boards);
  const activeBoardId = useAppSelector((state) => state.boards.activeBoardId);
  const isSidebarOpen = useAppSelector((state) => state.boards.isSidebarOpen);
  const dispatch = useAppDispatch();

  const [isAddingCol, setIsAddingCol] = useState(false);
  const [colTitle, setColTitle] = useState("");

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const activeBoard = boards.find((b) => b.id === activeBoardId);

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colTitle.trim() || !activeBoard) return;

    dispatch(addColumn({ boardId: activeBoard.id, title: colTitle.trim() }));
    setColTitle("");
    setIsAddingCol(false);
  };

  if (!activeBoard) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-gray-50 text-center p-8">
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm max-w-md">
          <span className="text-4xl">📋</span>
          <h2 className="text-xl font-bold text-gray-800 mt-4 mb-2">
            No Active Board
          </h2>
          {!isSidebarOpen && (
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow transition-all cursor-pointer"
            >
              Open Sidebar to Create Board
            </button>
          )}
        </div>
      </div>
    );
  }

  //  SEARCH AND FILTER LOGIC:
  // Column ya Task Title matches the input + matches priority filter!
  const filteredColumns = activeBoard.columns
    .map((column) => {
      const tasks = column.tasks.filter((task) => {
        // 1. Check Task Search: matches if search term matches task title OR column title
        const matchesSearch =
          searchTerm.trim() === "" ||
          column.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.title.toLowerCase().includes(searchTerm.toLowerCase());

        // 2. Check Priority Match
        const matchesPriority =
          priorityFilter === "All" || task.priority === priorityFilter;

        return matchesSearch && matchesPriority;
      });

      return {
        ...column,
        tasks,
      };
    })
    .filter((column) => {
      // Show columns which either matches search term directly OR have matching filtered tasks
      const colNameMatches =
        searchTerm.trim() === "" ||
        column.title.toLowerCase().includes(searchTerm.toLowerCase());

      const hasMatchingTasks = column.tasks.length > 0;

      return colNameMatches || hasMatchingTasks;
    });

  return (
    <div className="flex-1 bg-gray-50 h-full flex flex-col overflow-hidden">
      {/* Board Header Title Bar with Search and Filter tools */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ">
        {/* Board Title Area */}
        <div className="flex items-center gap-3">
          {!isSidebarOpen && (
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="p-1.5 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-600 hover:text-gray-900 cursor-pointer flex items-center justify-center transition-all"
              title="Show Sidebar"
            >
              <LuMenu />
            </button>
          )}
          <h1 className="text-xl font-semibold text-gray-800 flex items-center gap-2 truncate">
            {activeBoard.name}
          </h1>
        </div>

        {/* Search and Filters Tools */}
        <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-2 w-48 sm:w-60 text-xs border border-gray-300 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium transition-all"
            />
          </div>

          {/* Priority dropdown selector */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-gray-600"
          >
            <option value="All">All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* Columns Container (Horizontal Scroll Support) */}
      <div className="flex-1 flex gap-6 p-6 overflow-x-auto items-start">
        {filteredColumns.map((column) => (
          <Column key={column.id} boardId={activeBoard.id} column={column} />
        ))}

        {/* Dynamic Add Column form element */}
        <div className="w-76 ">
          {isAddingCol ? (
            <form
              onSubmit={handleAddColumn}
              className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3"
            >
              <input
                type="text"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                placeholder="Column title..."
                value={colTitle}
                onChange={(e) => setColTitle(e.target.value)}
                autoFocus
              />
              <div className="flex gap-2 justify-between">
                <button
                  type="submit"
                  className="px-3 w-[50%] py-1.5 text-sm bg-blue-500 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingCol(false)}
                  className="px-3 w-[50%] py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingCol(true)}
              className="w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-500/90 hover:text-gray-800 text-base font-semibold rounded-xl flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 transition-all cursor-pointer"
            >
              <MdAdd /> Add Column
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
