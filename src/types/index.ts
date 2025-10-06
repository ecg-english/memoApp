export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

export interface Memo {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  todos?: Todo[];
  calendarEvents?: CalendarEvent[];
}

export interface Todo {
  id: string;
  memoId: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
  parentTodoId?: string; // 細分化されたTo-Doの場合の親ID
  children?: Todo[]; // 子To-Do
  level?: number; // 階層レベル（0が最上位）
}

export interface CalendarEvent {
  id: string;
  memoId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  reminderEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  error?: string;
  data?: T;
}

export interface SearchResult {
  memos: Memo[];
  folders: Folder[];
}

export type Theme = 'light' | 'dark';

export interface AppState {
  folders: Folder[];
  memos: Memo[];
  currentFolder: string | null;
  selectedMemo: string | null;
  searchQuery: string;
  theme: Theme;
  isLoading: boolean;
  error: string | null;
}
