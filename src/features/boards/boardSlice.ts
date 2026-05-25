import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: string; // 'Low' | 'Medium' | 'High'
  dueDate: string;
  labels: string;
}

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

export interface Board {
  id: string;
  name: string;
  columns: Column[];
}

interface BoardState {
  boards: Board[];
  activeBoardId: string | null;
  isSidebarOpen: boolean; // Sidebar toggle state
}

// LocalStorage load structure
const loadState = (): BoardState => {
  try {
    const serializedState = localStorage.getItem("kanban_boards_state");
    if (serializedState === null) {
      return { boards: [], activeBoardId: null, isSidebarOpen: true };
    }
    const state = JSON.parse(serializedState);
    if (state.isSidebarOpen === undefined) {
      state.isSidebarOpen = true;
    }
    return state;
  } catch (err) {
    return { boards: [], activeBoardId: null, isSidebarOpen: true };
  }
};

const initialState: BoardState = loadState();

export const BoardSlice = createSlice({
  name: "board",
  initialState,
  reducers: {
    // 1. Sidebar toggle logic
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 2. Add Board
    addBoard: (state, action: PayloadAction<{ name: string }>) => {
      const newBoardId = Date.now().toString();
      const newBoard: Board = {
        id: newBoardId,
        name: action.payload.name,
        columns: [],
      };
      state.boards.push(newBoard);
      if (state.activeBoardId === null) {
        state.activeBoardId = newBoardId;
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 3. Set Active Board
    setActiveBoard: (state, action: PayloadAction<string>) => {
      state.activeBoardId = action.payload;
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 4. Update Board Name (Edit Option)
    updateBoardName: (state, action: PayloadAction<{ boardId: string; name: string }>) => {
      const board = state.boards.find((b) => b.id === action.payload.boardId);
      if (board) {
        board.name = action.payload.name;
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 5. Delete Board
    deleteBoard: (state, action: PayloadAction<string>) => {
      state.boards = state.boards.filter((b) => b.id !== action.payload);
      if (state.activeBoardId === action.payload) {
        state.activeBoardId = state.boards.length > 0 ? state.boards[0].id : null;
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 6. Add Column
    addColumn: (state, action: PayloadAction<{ boardId: string; title: string }>) => {
      const { boardId, title } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (board) {
        board.columns.push({
          id: `col-${Date.now()}`,
          title,
          tasks: [],
        });
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 7. Update Column Title (Edit Option)
    updateColumnTitle: (
      state,
      action: PayloadAction<{ boardId: string; columnId: string; title: string }>
    ) => {
      const { boardId, columnId, title } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (board) {
        const column = board.columns.find((col) => col.id === columnId);
        if (column) {
          column.title = title;
        }
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 8. Delete Column
    deleteColumn: (state, action: PayloadAction<{ boardId: string; columnId: string }>) => {
      const { boardId, columnId } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (board) {
        board.columns = board.columns.filter((col) => col.id !== columnId);
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 9. Drag Column to Reorder
    moveColumn: (
      state,
      action: PayloadAction<{ boardId: string; sourceColumnId: string; destColumnId: string }>
    ) => {
      const { boardId, sourceColumnId, destColumnId } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (!board) return;

      const sourceIndex = board.columns.findIndex((col) => col.id === sourceColumnId);
      const destIndex = board.columns.findIndex((col) => col.id === destColumnId);

      if (sourceIndex !== -1 && destIndex !== -1) {
        const [movedCol] = board.columns.splice(sourceIndex, 1);
        board.columns.splice(destIndex, 0, movedCol);
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 10. Add Task Card
    addTask: (
      state,
      action: PayloadAction<{
        boardId: string;
        columnId: string;
        title: string;
        description: string;
        priority: string;
        dueDate: string;
        labels: string;
      }>
    ) => {
      const { boardId, columnId, title, description, priority, dueDate, labels } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (board) {
        const column = board.columns.find((col) => col.id === columnId);
        if (column) {
          column.tasks.push({
            id: `task-${Date.now()}`,
            title,
            description,
            priority: priority || "Low",
            dueDate,
            labels,
          });
        }
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 11. Update Task Card (New Edit action)
    updateTask: (
      state,
      action: PayloadAction<{
        boardId: string;
        columnId: string;
        taskId: string;
        title: string;
        description: string;
        priority: string;
        dueDate: string;
        labels: string;
      }>
    ) => {
      const { boardId, columnId, taskId, title, description, priority, dueDate, labels } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (board) {
        const column = board.columns.find((col) => col.id === columnId);
        if (column) {
          const task = column.tasks.find((t) => t.id === taskId);
          if (task) {
            task.title = title;
            task.description = description;
            task.priority = priority;
            task.dueDate = dueDate;
            task.labels = labels;
          }
        }
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 12. Delete Task Card
    deleteTask: (state, action: PayloadAction<{ boardId: string; columnId: string; taskId: string }>) => {
      const { boardId, columnId, taskId } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (board) {
        const column = board.columns.find((col) => col.id === columnId);
        if (column) {
          column.tasks = column.tasks.filter((t) => t.id !== taskId);
        }
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },

    // 13. Move Task Card (Drag & Drop)
    moveTask: (
      state,
      action: PayloadAction<{
        boardId: string;
        sourceColumnId: string;
        destColumnId: string;
        taskId: string;
      }>
    ) => {
      const { boardId, sourceColumnId, destColumnId, taskId } = action.payload;
      const board = state.boards.find((b) => b.id === boardId);
      if (!board) return;

      const sourceColumn = board.columns.find((col) => col.id === sourceColumnId);
      const destColumn = board.columns.find((col) => col.id === destColumnId);
      if (!sourceColumn || !destColumn) return;

      const taskIndex = sourceColumn.tasks.findIndex((t) => t.id === taskId);
      if (taskIndex !== -1) {
        const [movedTask] = sourceColumn.tasks.splice(taskIndex, 1);
        destColumn.tasks.push(movedTask);
      }
      localStorage.setItem("kanban_boards_state", JSON.stringify(state));
    },
  },
});

export default BoardSlice.reducer;
export const {
  toggleSidebar,
  addBoard,
  setActiveBoard,
  updateBoardName,
  deleteBoard,
  addColumn,
  updateColumnTitle,
  deleteColumn,
  moveColumn,
  addTask,
  updateTask,
  deleteTask,
  moveTask,
} = BoardSlice.actions;
