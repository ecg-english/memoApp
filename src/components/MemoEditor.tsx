import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { aiService } from '../services/aiService';
import TodoList from './TodoList';
import Calendar from './Calendar';
import EventModal from './EventModal';
import DailyEventsModal from './DailyEventsModal';
import { Todo, CalendarEvent } from '../types';

const MemoEditor: React.FC = () => {
  const { 
    selectedMemo, 
    memos, 
    updateMemo, 
    createTodo,
    createCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    loadMemos,
    currentFolder,
    isLoading,
    setSelectedMemo 
  } = useApp();
  
  const memo = memos.find(m => m.id === selectedMemo);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingTodos, setIsGeneratingTodos] = useState(false);
  const [showTodos, setShowTodos] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showDailyEventsModal, setShowDailyEventsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (memo) {
      setTitle(memo.title);
      setContent(memo.content);
      setHasChanges(false);
      
      // To-Doが存在する場合は表示
      if (memo.todos && memo.todos.length > 0) {
        setShowTodos(true);
      }
    }
  }, [memo]);

  useEffect(() => {
    if (memo && (title !== memo.title || content !== memo.content)) {
      setHasChanges(true);
      
      // 自動保存（3秒後に実行）
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      
      saveTimeoutRef.current = setTimeout(async () => {
        if (hasChanges && memo) {
          await handleSave();
        }
      }, 3000);
    } else {
      setHasChanges(false);
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [title, content, memo, hasChanges]);

  const handleSave = async () => {
    if (!memo || !hasChanges || isSaving) return;

    setIsSaving(true);
    try {
      await updateMemo(memo.id, title, content);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save memo:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  const handleGenerateTodos = async () => {
    if (!memo || !content.trim()) return;

    setIsGeneratingTodos(true);
    try {
      const aiTodos = await aiService.generateTodosFromMemo(content);
      
      // AIで生成されたTo-Doをデータベースに保存
      const newTodos = await Promise.all(
        aiTodos.map(async (aiTodo) => {
          return await createTodo(memo.id, aiTodo.text, false, aiTodo.priority);
        })
      );
      
      // メモを再読み込みしてTo-Doを取得
      await loadMemos(currentFolder);
      
      // To-Do生成後は自動でアコーディオンを開く
      setShowTodos(true);
    } catch (error) {
      console.error('To-Do生成エラー:', error);
      alert('To-Doリストの生成に失敗しました');
    } finally {
      setIsGeneratingTodos(false);
    }
  };

  const handleTodosUpdate = (updatedTodos: any[]) => {
    // To-Doリストの更新処理
    console.log('To-Doリストが更新されました:', updatedTodos);
  };

  const handleAddToCalendar = (todo: Todo) => {
    setSelectedTodo(todo);
    setSelectedDate(new Date());
    setShowEventModal(true);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowDailyEventsModal(true);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedDate(undefined);
    setShowEventModal(true);
  };

  const handleAddEvent = () => {
    setSelectedEvent(null);
    setShowEventModal(true);
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await deleteCalendarEvent(eventId);
    } catch (error) {
      console.error('イベント削除エラー:', error);
      alert('イベントの削除に失敗しました');
    }
  };

  const handleSaveEvent = async (eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!memo) return;

    try {
      // 選択されたTo-Doからイベントを作成する場合
      if (selectedTodo) {
        const eventWithTodoData = {
          ...eventData,
          title: selectedTodo.text,
          description: `To-Do: ${selectedTodo.text}`,
          memoId: memo.id
        };
        await createCalendarEvent(
          memo.id,
          eventWithTodoData.title,
          eventWithTodoData.description,
          eventWithTodoData.startDate,
          eventWithTodoData.endDate,
          eventWithTodoData.allDay,
          eventWithTodoData.reminderEmail
        );
      } else {
        // 通常のイベント作成
        await createCalendarEvent(
          memo.id,
          eventData.title,
          eventData.description,
          eventData.startDate,
          eventData.endDate,
          eventData.allDay,
          eventData.reminderEmail
        );
      }
      
      setShowEventModal(false);
      setSelectedEvent(null);
      setSelectedDate(undefined);
      setSelectedTodo(null);
    } catch (error) {
      console.error('イベント保存エラー:', error);
      alert('イベントの保存に失敗しました');
    }
  };

  const handleCloseEventModal = () => {
    setShowEventModal(false);
    setSelectedEvent(null);
    setSelectedDate(undefined);
    setSelectedTodo(null);
  };

  const handleCloseDailyEventsModal = () => {
    setShowDailyEventsModal(false);
    setSelectedDate(undefined);
  };

  // 選択された日のイベントを取得
  const getEventsForDate = (date: Date) => {
    if (!memo || !memo.calendarEvents) return [];
    
    return memo.calendarEvents.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  if (!memo) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400">メモが見つかりません</p>
        </div>
      </div>
    );
  }

  return (
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-800">
      {/* ヘッダー */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSelectedMemo(null)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
            >
              <svg className="h-5 w-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center space-x-2">
              {hasChanges && (
                <div className="flex items-center space-x-1 text-sm text-orange-600 dark:text-orange-400">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span>未保存</span>
                </div>
              )}
              {isSaving && (
                <div className="flex items-center space-x-1 text-sm text-blue-600 dark:text-blue-400">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-500"></div>
                  <span>保存中...</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleGenerateTodos}
              disabled={!content.trim() || isGeneratingTodos}
              className="btn-secondary text-sm flex items-center space-x-2"
            >
              {isGeneratingTodos ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                  <span>AI生成中...</span>
                </>
              ) : (
                <>
                  <span>🤖</span>
                  <span>AI To-Do生成</span>
                </>
              )}
            </button>
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={`text-sm flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors duration-200 ${
                showCalendar 
                  ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <span>📅</span>
              <span>カレンダー</span>
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
              className="btn-primary text-sm"
            >
              保存
            </button>
          </div>
        </div>
      </div>

      {/* エディター */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            onKeyDown={handleKeyDown}
            placeholder="メモのタイトルを入力..."
            className="w-full text-2xl font-semibold bg-transparent border-none outline-none text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
          />
        </div>
        
        <div className="p-4">
          <textarea
            ref={contentRef}
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder="メモの内容を入力..."
            className="w-full resize-none bg-transparent border-none outline-none text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 leading-relaxed"
            style={{ 
              minHeight: '200px', 
              maxHeight: '300px' 
            }}
          />
        </div>

        {/* To-Doリストセクション */}
        {memo && memo.todos && memo.todos.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700">
            <div 
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
              onClick={() => setShowTodos(!showTodos)}
            >
              <div className="flex items-center space-x-3">
                <div className={`transform transition-transform duration-200 ${showTodos ? 'rotate-90' : ''}`}>
                  <svg className="h-5 w-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  🤖 AI生成 To-Doリスト
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                  {memo.todos.length}件
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {showTodos ? '折りたたむ' : '展開'}
                </span>
                <svg className={`h-4 w-4 text-gray-500 dark:text-gray-400 transform transition-transform duration-200 ${showTodos ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            
            {showTodos && (
              <div className="px-4 pb-4 animate-fade-in">
                <TodoList
                  memoId={memo.id}
                  todos={memo.todos || []}
                  onTodosUpdate={handleTodosUpdate}
                  onAddToCalendar={handleAddToCalendar}
                />
              </div>
            )}
          </div>
        )}

        {/* カレンダーセクション */}
        {showCalendar && (
          <div className="border-t border-gray-200 dark:border-gray-700 p-4">
                    <Calendar
                      events={memo.calendarEvents || []}
                      onEventClick={handleEventClick}
                      onDateClick={handleDateClick}
                    />
          </div>
        )}
      </div>

      {/* フッター */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <div>
            作成日: {new Date(memo.createdAt).toLocaleString('ja-JP')}
          </div>
          <div>
            更新日: {new Date(memo.updatedAt).toLocaleString('ja-JP')}
          </div>
        </div>
      </div>

              {/* イベントモーダル */}
              <EventModal
                isOpen={showEventModal}
                onClose={handleCloseEventModal}
                onSave={handleSaveEvent}
                event={selectedEvent}
                selectedDate={selectedDate}
              />

              {/* 日別予定一覧モーダル */}
              <DailyEventsModal
                isOpen={showDailyEventsModal}
                onClose={handleCloseDailyEventsModal}
                date={selectedDate || new Date()}
                events={selectedDate ? getEventsForDate(selectedDate) : []}
                onEventClick={handleEventClick}
                onAddEvent={handleAddEvent}
                onDeleteEvent={handleDeleteEvent}
              />
            </div>
          );
        };

        export default MemoEditor;
