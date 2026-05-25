import { useAppSelector } from "./app/hooks";
import { BoardContainer } from "./components/layout/BoardContainer";
import { Sidebar } from "./components/layout/Sidebar";

function App() {
  const isSidebarOpen = useAppSelector((state) => state.boards.isSidebarOpen);

  return (
    <div className="flex h-screen w-screen bg-gray-50 overflow-hidden font-sans antialiased text-gray-900">
      {/* Left Sidebar - Sliding layout simulation */}
      {isSidebarOpen && <Sidebar />}

      {/* Right Content Area - Responsive Flex (Board Container) */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <BoardContainer />
      </main>
    </div>
  );
}

export default App;
