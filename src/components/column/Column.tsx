import { useState } from "react";
import { useAppDispatch } from "../../app/hooks";
import {
  addTask,
  updateTask,
  moveTask,
  deleteTask,
  deleteColumn,
  updateColumnTitle,
  moveColumn,
} from "../../features/boards/boardSlice";
import { type Column as ColumnType } from "../../features/boards/boardSlice";
import { FiEdit3 } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import { SlOptions } from "react-icons/sl";
import { SlCalender } from "react-icons/sl";
import { IoMdAdd } from "react-icons/io";
import { CgMenuGridO } from "react-icons/cg";

interface ColumnProps {
  boardId: string;
  column: ColumnType;
}

export const Column = ({ boardId, column }: ColumnProps) => {
  // Modal toggle & edit state parameters
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  // Modal form states
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [priority, setPriority] = useState("Low");
  const [dueDate, setDueDate] = useState("");
  const [labels, setLabels] = useState("");

  // Column renaming states
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempColTitle, setTempColTitle] = useState(column.title);

  const dispatch = useAppDispatch();

  // Opening modal handlers
  const handleOpenAddModal = () => {
    setModalMode("add");
    setTaskTitle("");
    setTaskDescription("");
    setPriority("Low");
    setDueDate("");
    setLabels("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: any) => {
    setModalMode("edit");
    setActiveTaskId(task.id);
    setTaskTitle(task.title);
    setTaskDescription(task.description);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setLabels(task.labels);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    if (modalMode === "add") {
      dispatch(
        addTask({
          boardId,
          columnId: column.id,
          title: taskTitle.trim(),
          description: taskDescription.trim(),
          priority,
          dueDate,
          labels: labels.trim(),
        }),
      );
    } else {
      if (activeTaskId) {
        dispatch(
          updateTask({
            boardId,
            columnId: column.id,
            taskId: activeTaskId,
            title: taskTitle.trim(),
            description: taskDescription.trim(),
            priority,
            dueDate,
            labels: labels.trim(),
          }),
        );
      }
    }
    setIsModalOpen(false);
  };

  const handleSaveColTitle = () => {
    if (tempColTitle.trim() && tempColTitle.trim() !== column.title) {
      dispatch(
        updateColumnTitle({
          boardId,
          columnId: column.id,
          title: tempColTitle.trim(),
        }),
      );
    }
    setIsEditingTitle(false);
  };

  const handleDeleteColumn = () => {
    if (window.confirm("Are you sure you want to delete this list?")) {
      dispatch(deleteColumn({ boardId, columnId: column.id }));
    }
  };

  const handleDeleteTask = (taskId: string) => {
    dispatch(deleteTask({ boardId, columnId: column.id, taskId }));
  };

  // Drag and drop handlers
  const handleColumnDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("type", "column");
    e.dataTransfer.setData("columnId", column.id);
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.stopPropagation();
    e.dataTransfer.setData("type", "task");
    e.dataTransfer.setData("taskId", taskId);
    e.dataTransfer.setData("sourceColumnId", column.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("type");

    if (type === "task") {
      const taskId = e.dataTransfer.getData("taskId");
      const sourceColumnId = e.dataTransfer.getData("sourceColumnId");
      if (sourceColumnId !== column.id) {
        dispatch(
          moveTask({
            boardId,
            sourceColumnId,
            destColumnId: column.id,
            taskId,
          }),
        );
      }
    } else if (type === "column") {
      const sourceColumnId = e.dataTransfer.getData("columnId");
      if (sourceColumnId !== column.id) {
        dispatch(
          moveColumn({
            boardId,
            sourceColumnId,
            destColumnId: column.id,
          }),
        );
      }
    }
  };

  const getPriorityColor = (prio: string) => {
    switch (prio) {
      case "High":
        return "bg-red-100 text-red-700 border-red-200";
      case "Medium":
        return "bg-amber-100 text-amber-700 border-amber-200";
      default:
        return "bg-green-100 text-green-700 border-green-200";
    }
  };

  return (
    <div
      draggable="true"
      onDragStart={handleColumnDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex flex-col bg-gray-100 w-76 rounded-xl border border-gray-200 max-h-[82vh] overflow-hidden shadow-sm flex-shrink-0 cursor-grab active:cursor-grabbing hover:shadow-md transition-all"
    >
      {/* Column Title Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white cursor-move">
        {isEditingTitle ? (
          <input
            type="text"
            className="px-2 py-0.5 text-sm border border-blue-500 bg-white rounded font-bold text-gray-700 w-44 focus:outline-none"
            value={tempColTitle}
            onChange={(e) => setTempColTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveColTitle();
              if (e.key === "Escape") setIsEditingTitle(false);
            }}
            onBlur={handleSaveColTitle}
            autoFocus
          />
        ) : (
          <h3 className="font-bold text-gray-700 text-sm flex items-center gap-2 max-w-[80%]">
            <span
              onClick={() => setIsEditingTitle(true)}
              className="truncate hover:underline cursor-pointer flex items-center gap-2"
            >
              <CgMenuGridO className="text-xl" /> {column.title}
            </span>
          </h3>
        )}
        <div className="flex gap-1.5">
          <span className="bg-gray-100 text-gray-600 px-2.5  text-xs rounded-full font-medium flex items-center">
            {column.tasks.length}
          </span>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-gray-400  p-1 rounded cursor-pointer"
            >
              <SlOptions />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-28 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <button
                  onClick={() => {
                    setIsEditingTitle(true);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex gap-2 items-center"
                >
                  <FiEdit3 /> Rename
                </button>

                <button
                  onClick={() => {
                    handleDeleteColumn();
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex gap-2 items-center"
                >
                  <RiDeleteBinLine /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Cards List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 cursor-default select-none">
        {column.tasks.length === 0 ? (
          <div className="text-center py-8 text-xs text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
            No tasks yet. Drag here!
          </div>
        ) : (
          column.tasks.map((task) => (
            <div
              key={task.id}
              draggable="true"
              onDragStart={(e) => handleDragStart(e, task.id)}
              className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:shadow transition-shadow cursor-grab active:cursor-grabbing hover:border-blue-400 flex flex-col gap-2 relative group"
            >
              {/* Title & Action Buttons */}
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-semibold text-gray-800 pr-14 truncate flex items-center gap-1">
                  <CgMenuGridO />
                  {task.title}
                </h4>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 absolute right-2 top-2 transition-all">
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    className="text-gray-400 hover:text-blue-500 cursor-pointer p-1 text-xs bg-white rounded shadow-sm border border-gray-100 hover:bg-gray-50 flex items-center justify-center"
                  >
                    <FiEdit3 size={12} />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="text-gray-400 hover:text-red-500 cursor-pointer p-1 text-xs bg-white rounded shadow-sm border border-gray-100 hover:bg-gray-50 flex items-center justify-center"
                  >
                    <RiDeleteBinLine size={12} />
                  </button>
                </div>
              </div>

              {/* Description */}
              {task.description && (
                <p className="text-xs text-gray-500 line-clamp-2">
                  {task.description}
                </p>
              )}

              {/* Tags / Meta Information */}
              {(task.priority || task.dueDate || task.labels) && (
                <div className="flex flex-wrap items-center gap-1.5 mt-1 border-t border-gray-50 pt-2">
                  {task.priority && (
                    <span
                      className={`text-[10px] px-2 py-0.5 font-bold rounded-full border ${getPriorityColor(task.priority)}`}
                    >
                      {task.priority}
                    </span>
                  )}
                  {task.labels && (
                    <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 font-medium rounded-full truncate max-w-[100px]">
                      {task.labels}
                    </span>
                  )}
                  {task.dueDate && (
                    <span className="text-[10px] bg-purple-50 text-purple-600 border border-purple-100 px-2 py-0.5 font-medium rounded-full flex items-center gap-2">
                      <SlCalender />
                      {task.dueDate}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Task Button */}
      <div className="p-3 bg-white border-t border-gray-200 cursor-default">
        <button
          onClick={handleOpenAddModal}
          className="w-full text-left py-1.5 px-2 hover:bg-gray-50 text-gray-500 hover:text-gray-700 text-sm font-medium rounded-lg flex items-center gap-1.5 transition-all cursor-pointer bg-transparent"
        >
          <IoMdAdd /> Add Task
        </button>
      </div>

      {/*  CENTRAL TASK MODAL (Add & Edit details with blurred overlay) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100 transform transition-all animate-fadeIn">
            {/* Modal Header */}
            <div className="flex items-center justify-between  border-gray-200 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-lg">
                {modalMode === "add" ? "New Task" : "Edit Task"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold p-1 cursor-pointer bg-transparent"
              >
                ✕
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleModalSubmit} className="space-y-4">
              {/* Task Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-500  tracking-wider mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="Task title..."
                  className="w-full px-3 py-2 text-sm  bg-gray-100 border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  autoFocus
                />
              </div>

              {/* Task Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-500  tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  placeholder="Add a Description..."
                  className="w-full px-3 py-2 text-sm bg-gray-100 border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Priority & Due Date side-by-side */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500  tracking-wider mb-1.5">
                    Priority
                  </label>
                  <select
                    className="w-full px-3 py-2 text-sm bg-gray-100 border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 "
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500  tracking-wider mb-1.5">
                    Due Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 text-sm bg-gray-100 border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 "
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Labels */}
              <div>
                <label className="block text-xs font-semibold text-gray-500  tracking-wider mb-1.5">
                  Labels (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="design, frontend, urgent"
                  className="w-full px-3 py-2 text-sm bg-gray-100 border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={labels}
                  onChange={(e) => setLabels(e.target.value)}
                />
              </div>

              {/* Actions Footer */}
              <div className="flex gap-3 justify-end  border-gray-150 pt-4 mt-6">
                <button
                  type="submit"
                  className="px-4 py-2 w-full text-sm bg-blue-500 hover:bg-blue-400 text-white font-semibold rounded-lg shadow-sm cursor-pointer transition-colors"
                >
                  {modalMode === "add" ? "Create Task" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
