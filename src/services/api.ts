import { Folder, Memo, ApiResponse, Todo, CalendarEvent } from '../types';

// GAS Web AppのURL（直接接続）
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://script.google.com/macros/s/AKfycbziJrhvvLtj2V3qzbCbptF4XVhUt67T962_--vHkfWxBKLXndd8GQ-LSAUf_8lQmSNzjQ/exec';

class ApiService {
  private async request<T>(action: string, params: Record<string, any> = {}): Promise<T> {
    const url = new URL(API_BASE_URL);
    url.searchParams.set('action', action);
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        url.searchParams.set(key, value.toString());
      }
    });

    try {
      // CORS問題を回避するため、mode: 'no-cors'を使用
      const response = await fetch(url.toString(), {
        method: 'GET',
        mode: 'cors',
        cache: 'no-cache',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // フォルダ関連
  async getFolders(): Promise<Folder[]> {
    return this.request<Folder[]>('getFolders');
  }

  async createFolder(name: string, parentId: string | null = null): Promise<Folder> {
    return this.request<Folder>('createFolder', { name, parentId });
  }

  async updateFolder(id: string, name: string): Promise<ApiResponse> {
    return this.request<ApiResponse>('updateFolder', { id, name });
  }

  async deleteFolder(id: string): Promise<ApiResponse> {
    return this.request<ApiResponse>('deleteFolder', { id });
  }

  // メモ関連
  async getMemos(folderId: string | null = null): Promise<Memo[]> {
    return this.request<Memo[]>('getMemos', { folderId });
  }

  async createMemo(title: string, content: string, folderId: string | null = null): Promise<Memo> {
    return this.request<Memo>('createMemo', { title, content, folderId });
  }

  async updateMemo(id: string, title: string, content: string): Promise<ApiResponse> {
    return this.request<ApiResponse>('updateMemo', { id, title, content });
  }

  async deleteMemo(id: string): Promise<ApiResponse> {
    return this.request<ApiResponse>('deleteMemo', { id });
  }

  async moveMemo(id: string, folderId: string | null): Promise<ApiResponse> {
    return this.request<ApiResponse>('moveMemo', { id, folderId });
  }

  // 検索
  async searchMemos(query: string): Promise<Memo[]> {
    return this.request<Memo[]>('searchMemos', { query });
  }

  // To-Do関連
  async createTodo(memoId: string, text: string, completed: boolean, priority: 'low' | 'medium' | 'high', parentTodoId?: string): Promise<Todo> {
    return this.request<Todo>('createTodo', { memoId, text, completed, priority, parentTodoId });
  }

  async updateTodo(id: string, text: string, completed: boolean): Promise<ApiResponse> {
    return this.request<ApiResponse>('updateTodo', { id, text, completed });
  }

  async deleteTodo(id: string): Promise<ApiResponse> {
    return this.request<ApiResponse>('deleteTodo', { id });
  }

  async getTodos(memoId: string): Promise<Todo[]> {
    return this.request<Todo[]>('getTodos', { memoId });
  }

  // カレンダーイベント関連
  async getCalendarEvents(memoId: string): Promise<CalendarEvent[]> {
    return this.request<CalendarEvent[]>('getCalendarEvents', { memoId });
  }

  async createCalendarEvent(
    memoId: string, 
    title: string, 
    description: string, 
    startDate: string, 
    endDate: string, 
    allDay: boolean, 
    reminderEmail?: string
  ): Promise<CalendarEvent> {
    return this.request<CalendarEvent>('createCalendarEvent', { 
      memoId, 
      title, 
      description, 
      startDate, 
      endDate, 
      allDay, 
      reminderEmail 
    });
  }

  async updateCalendarEvent(
    id: string, 
    title: string, 
    description: string, 
    startDate: string, 
    endDate: string, 
    allDay: boolean, 
    reminderEmail?: string
  ): Promise<ApiResponse> {
    return this.request<ApiResponse>('updateCalendarEvent', { 
      id, 
      title, 
      description, 
      startDate, 
      endDate, 
      allDay, 
      reminderEmail 
    });
  }

  async deleteCalendarEvent(id: string): Promise<ApiResponse> {
    return this.request<ApiResponse>('deleteCalendarEvent', { id });
  }
}

export const apiService = new ApiService();
