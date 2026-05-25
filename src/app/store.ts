import { configureStore } from "@reduxjs/toolkit";
import boardReducer from "../features/boards/boardSlice";

export const store = configureStore({
  reducer: {
    boards: boardReducer,
  },
});

// Store ke state aur dispatch ke types export karein taki hooks.ts inhe use kar sake
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
