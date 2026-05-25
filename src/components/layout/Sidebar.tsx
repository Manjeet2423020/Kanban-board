import { useAppDispatch } from "../../app/hooks";
import { toggleSidebar } from "../../features/boards/boardSlice";
import { BoardList } from "../../features/boards/BoardList";
import { MdOutlineSpaceDashboard } from "react-icons/md";
import { IoIosArrowBack } from "react-icons/io";

export const Sidebar = () => {
  const dispatch = useAppDispatch();

  return (
    <aside className="w-64 border-r border-gray-200 bg-white h-screen flex flex-col  transition-all duration-300">
      {/* Brand Logo & Header with Close option */}
      <div className="border-b border-gray-200 h-16 flex items-center justify-between px-6 ">
        <h1 className="font-bold text-xl  tracking-tight flex items-center gap-2">
          <MdOutlineSpaceDashboard className="text-blue-500 text-2xl" />
          <span className="text-lg font-semibold">Ariabatix Kanban</span>
        </h1>
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="p-1 hover:bg-gray-100 rounded-full text-gray-500 hover:text-gray-600 cursor-pointer transition-colors"
          title="Hide Sidebar"
        >
          <IoIosArrowBack />
        </button>
      </div>

      {/* Boards List */}
      <div className="flex-1 overflow-y-auto py-2">
        <BoardList />
      </div>
    </aside>
  );
};
