import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, Folder, Memo, Theme, Todo, CalendarEvent } from '../types';
import { apiService } from '../services/api';

interface AppContextType extends AppState {
  // Actions
  setCurrentFolder: (folderId: string | null) => void;
  setSelectedMemo: (memoId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setTheme: (theme: Theme) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // API Actions
  loadFolders: () => Promise<void>;
  loadMemos: (folderId?: string | null) => Promise<void>;
  createFolder: (name: string, parentId?: string | null) => Promise<void>;
  updateFolder: (id: string, name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  createMemo: (title: string, content: string, folderId?: string | null) => Promise<void>;
  updateMemo: (id: string, title: string, content: string) => Promise<void>;
  deleteMemo: (id: string) => Promise<void>;
  moveMemo: (id: string, folderId: string | null) => Promise<void>;
  searchMemos: (query: string) => Promise<void>;
  
  // To-Do Actions
  createTodo: (memoId: string, text: string, completed: boolean, priority: 'low' | 'medium' | 'high', parentTodoId?: string) => Promise<Todo>;
  updateTodo: (id: string, text: string, completed: boolean) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  // カレンダーイベント関連
  getCalendarEvents: (memoId: string) => Promise<CalendarEvent[]>;
  createCalendarEvent: (memoId: string, title: string, description: string, startDate: string, endDate: string, allDay: boolean, reminderEmail?: string) => Promise<CalendarEvent>;
  updateCalendarEvent: (id: string, title: string, description: string, startDate: string, endDate: string, allDay: boolean, reminderEmail?: string) => Promise<void>;
  deleteCalendarEvent: (id: string) => Promise<void>;
}

type AppAction =
  | { type: 'SET_CURRENT_FOLDER'; payload: string | null }
  | { type: 'SET_SELECTED_MEMO'; payload: string | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_THEME'; payload: Theme }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_FOLDERS'; payload: Folder[] }
  | { type: 'SET_MEMOS'; payload: Memo[] }
  | { type: 'ADD_FOLDER'; payload: Folder }
  | { type: 'UPDATE_FOLDER'; payload: { id: string; name: string } }
  | { type: 'DELETE_FOLDER'; payload: string }
  | { type: 'ADD_MEMO'; payload: Memo }
  | { type: 'UPDATE_MEMO'; payload: { id: string; title: string; content: string; updatedAt: string } }
  | { type: 'DELETE_MEMO'; payload: string }
  | { type: 'MOVE_MEMO'; payload: { id: string; folderId: string | null } }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: { id: string; text: string; completed: boolean } }
  | { type: 'DELETE_TODO'; payload: string }
  // カレンダーイベント関連
  | { type: 'ADD_CALENDAR_EVENT'; payload: CalendarEvent }
  | { type: 'UPDATE_CALENDAR_EVENT'; payload: CalendarEvent }
  | { type: 'DELETE_CALENDAR_EVENT'; payload: string };

const initialState: AppState = {
  folders: [],
  memos: [],
  currentFolder: null,
  selectedMemo: null,
  searchQuery: '',
  theme: 'light',
  isLoading: false,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CURRENT_FOLDER':
      return { ...state, currentFolder: action.payload };
    case 'SET_SELECTED_MEMO':
      return { ...state, selectedMemo: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_FOLDERS':
      return { ...state, folders: action.payload };
    case 'SET_MEMOS':
      return { ...state, memos: action.payload };
    case 'ADD_FOLDER':
      return { ...state, folders: [...state.folders, action.payload] };
    case 'UPDATE_FOLDER':
      return {
        ...state,
        folders: state.folders.map(folder =>
          folder.id === action.payload.id
            ? { ...folder, name: action.payload.name }
            : folder
        ),
      };
    case 'DELETE_FOLDER':
      return {
        ...state,
        folders: state.folders.filter(folder => folder.id !== action.payload),
        memos: state.memos.filter(memo => memo.folderId !== action.payload),
      };
    case 'ADD_MEMO':
      return { ...state, memos: [...state.memos, action.payload] };
    case 'UPDATE_MEMO':
      return {
        ...state,
        memos: state.memos.map(memo =>
          memo.id === action.payload.id
            ? { ...memo, title: action.payload.title, content: action.payload.content, updatedAt: action.payload.updatedAt }
            : memo
        ),
      };
    case 'DELETE_MEMO':
      return {
        ...state,
        memos: state.memos.filter(memo => memo.id !== action.payload),
        selectedMemo: state.selectedMemo === action.payload ? null : state.selectedMemo,
      };
    case 'MOVE_MEMO':
      return {
        ...state,
        memos: state.memos.map(memo =>
          memo.id === action.payload.id
            ? { ...memo, folderId: action.payload.folderId }
            : memo
        ),
      };
    case 'ADD_TODO':
      return {
        ...state,
        memos: state.memos.map(memo =>
          memo.id === action.payload.memoId
            ? { ...memo, todos: [...(memo.todos || []), action.payload] }
            : memo
        ),
      };
    case 'UPDATE_TODO':
      return {
        ...state,
        memos: state.memos.map(memo => ({
          ...memo,
          todos: memo.todos?.map(todo =>
            todo.id === action.payload.id
              ? { ...todo, text: action.payload.text, completed: action.payload.completed }
              : todo
          ) || []
        })),
      };
    case 'DELETE_TODO':
      return {
        ...state,
        memos: state.memos.map(memo => ({
          ...memo,
          todos: memo.todos?.filter(todo => todo.id !== action.payload) || []
        })),
      };
    // カレンダーイベント関連
    case 'ADD_CALENDAR_EVENT':
      return {
        ...state,
        memos: state.memos.map(memo =>
          memo.id === action.payload.memoId
            ? { ...memo, calendarEvents: [...(memo.calendarEvents || []), action.payload] }
            : memo
        )
      };
    case 'UPDATE_CALENDAR_EVENT':
      return {
        ...state,
        memos: state.memos.map(memo => ({
          ...memo,
          calendarEvents: memo.calendarEvents?.map(event =>
            event.id === action.payload.id ? action.payload : event
          ) || []
        }))
      };
    case 'DELETE_CALENDAR_EVENT':
      return {
        ...state,
        memos: state.memos.map(memo => ({
          ...memo,
          calendarEvents: memo.calendarEvents?.filter(event => event.id !== action.payload) || []
        }))
      };
    default:
      return state;
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Basic setters
  const setCurrentFolder = (folderId: string | null) => {
    dispatch({ type: 'SET_CURRENT_FOLDER', payload: folderId });
  };

  const setSelectedMemo = (memoId: string | null) => {
    dispatch({ type: 'SET_SELECTED_MEMO', payload: memoId });
  };

  const setSearchQuery = (query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  };

  const setTheme = (theme: Theme) => {
    dispatch({ type: 'SET_THEME', payload: theme });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  // API Actions
  const loadFolders = async () => {
    try {
      setLoading(true);
      setError(null);
      const folders = await apiService.getFolders();
      dispatch({ type: 'SET_FOLDERS', payload: folders });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'フォルダの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const loadMemos = async (folderId?: string | null) => {
    try {
      setLoading(true);
      setError(null);
      const memos = await apiService.getMemos(folderId);
      
      // 各メモのTo-Doを読み込む
      const memosWithTodos = await Promise.all(
        memos.map(async (memo) => {
          try {
            const todos = await apiService.getTodos(memo.id);
            return { ...memo, todos };
          } catch (error) {
            console.error(`Failed to load todos for memo ${memo.id}:`, error);
            return { ...memo, todos: [] };
          }
        })
      );
      
      dispatch({ type: 'SET_MEMOS', payload: memosWithTodos });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'メモの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const createFolder = async (name: string, parentId?: string | null) => {
    try {
      setLoading(true);
      setError(null);
      const folder = await apiService.createFolder(name, parentId);
      dispatch({ type: 'ADD_FOLDER', payload: folder });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'フォルダの作成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const updateFolder = async (id: string, name: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.updateFolder(id, name);
      dispatch({ type: 'UPDATE_FOLDER', payload: { id, name } });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'フォルダの更新に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const deleteFolder = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.deleteFolder(id);
      dispatch({ type: 'DELETE_FOLDER', payload: id });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'フォルダの削除に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const createMemo = async (title: string, content: string, folderId?: string | null) => {
    try {
      setLoading(true);
      setError(null);
      const memo = await apiService.createMemo(title, content, folderId);
      dispatch({ type: 'ADD_MEMO', payload: memo });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'メモの作成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const updateMemo = async (id: string, title: string, content: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.updateMemo(id, title, content);
      const updatedAt = new Date().toISOString();
      dispatch({ type: 'UPDATE_MEMO', payload: { id, title, content, updatedAt } });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'メモの更新に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const deleteMemo = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.deleteMemo(id);
      dispatch({ type: 'DELETE_MEMO', payload: id });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'メモの削除に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const moveMemo = async (id: string, folderId: string | null) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.moveMemo(id, folderId);
      dispatch({ type: 'MOVE_MEMO', payload: { id, folderId } });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'メモの移動に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const searchMemos = async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const memos = await apiService.searchMemos(query);
      dispatch({ type: 'SET_MEMOS', payload: memos });
    } catch (error) {
      setError(error instanceof Error ? error.message : '検索に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // To-Do Actions
  const createTodo = async (memoId: string, text: string, completed: boolean, priority: 'low' | 'medium' | 'high', parentTodoId?: string): Promise<Todo> => {
    try {
      setLoading(true);
      setError(null);
      const todo = await apiService.createTodo(memoId, text, completed, priority, parentTodoId);
      dispatch({ type: 'ADD_TODO', payload: todo });
      return todo;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'To-Doの作成に失敗しました');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateTodo = async (id: string, text: string, completed: boolean) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.updateTodo(id, text, completed);
      dispatch({ type: 'UPDATE_TODO', payload: { id, text, completed } });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'To-Doの更新に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.deleteTodo(id);
      dispatch({ type: 'DELETE_TODO', payload: id });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'To-Doの削除に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // カレンダーイベント関連
  const getCalendarEvents = async (memoId: string): Promise<CalendarEvent[]> => {
    try {
      setLoading(true);
      setError(null);
      const events = await apiService.getCalendarEvents(memoId);
      return events;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'カレンダーイベントの取得に失敗しました');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createCalendarEvent = async (
    memoId: string, 
    title: string, 
    description: string, 
    startDate: string, 
    endDate: string, 
    allDay: boolean, 
    reminderEmail?: string
  ): Promise<CalendarEvent> => {
    try {
      setLoading(true);
      setError(null);
      const event = await apiService.createCalendarEvent(memoId, title, description, startDate, endDate, allDay, reminderEmail);
      dispatch({ type: 'ADD_CALENDAR_EVENT', payload: event });
      return event;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'カレンダーイベントの作成に失敗しました');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateCalendarEvent = async (
    id: string, 
    title: string, 
    description: string, 
    startDate: string, 
    endDate: string, 
    allDay: boolean, 
    reminderEmail?: string
  ) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.updateCalendarEvent(id, title, description, startDate, endDate, allDay, reminderEmail);
      // 更新されたイベントを取得してstateを更新
      const updatedEvent: CalendarEvent = {
        id,
        memoId: '', // 実際の実装では適切なmemoIdを設定
        title,
        description,
        startDate,
        endDate,
        allDay,
        reminderEmail,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      dispatch({ type: 'UPDATE_CALENDAR_EVENT', payload: updatedEvent });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'カレンダーイベントの更新に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const deleteCalendarEvent = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiService.deleteCalendarEvent(id);
      dispatch({ type: 'DELETE_CALENDAR_EVENT', payload: id });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'カレンダーイベントの削除に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    loadFolders();
    loadMemos();
  }, []);

  const value: AppContextType = {
    ...state,
    setCurrentFolder,
    setSelectedMemo,
    setSearchQuery,
    setTheme,
    setLoading,
    setError,
    loadFolders,
    loadMemos,
    createFolder,
    updateFolder,
    deleteFolder,
    createMemo,
    updateMemo,
    deleteMemo,
    moveMemo,
    searchMemos,
    createTodo,
    updateTodo,
    deleteTodo,
    // カレンダーイベント関連
    getCalendarEvents,
    createCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
