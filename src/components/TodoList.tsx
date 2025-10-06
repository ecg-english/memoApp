import React, { useState, useMemo } from 'react';
import { Todo } from '../types';
import { useApp } from '../context/AppContext';
import { aiService } from '../services/aiService';

// 階層構造用のTodo型（再帰的型を避けてシンプルに）
type HierarchicalTodo = Todo & { children: Todo[] };

interface TodoListProps {
  memoId: string;
  todos: Todo[];
  onTodosUpdate: (todos: Todo[]) => void;
  onAddToCalendar?: (todo: Todo) => void;
}

const TodoList: React.FC<TodoListProps> = ({ memoId, todos, onTodosUpdate, onAddToCalendar }) => {
  const { updateTodo, createTodo, deleteTodo } = useApp();
  const [isRefining, setIsRefining] = useState<string | null>(null);
  const [editingTodo, setEditingTodo] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoPriority, setNewTodoPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [collapsedTodos, setCollapsedTodos] = useState<Set<string>>(new Set());

  // 階層構造を構築する関数
  const buildHierarchy = useMemo((): HierarchicalTodo[] => {
    const todoMap = new Map<string, HierarchicalTodo>();
    const rootTodos: HierarchicalTodo[] = [];

    // 全てのTo-Doをマップに追加
    todos.forEach(todo => {
      todoMap.set(todo.id, { ...todo, children: [] });
    });

    // 親子関係を構築
    todos.forEach(todo => {
      const todoWithChildren = todoMap.get(todo.id)!;
      if (todo.parentTodoId) {
        const parent = todoMap.get(todo.parentTodoId);
        if (parent) {
          parent.children.push(todoWithChildren);
        }
      } else {
        rootTodos.push(todoWithChildren);
      }
    });

    return rootTodos;
  }, [todos]);

  const handleToggleTodo = async (todoId: string, completed: boolean) => {
    const todo = todos.find(t => t.id === todoId);
    if (todo) {
      await updateTodo(todoId, todo.text, completed);
    }
  };

  const handleRefineTodo = async (todoId: string, todoText: string) => {
    setIsRefining(todoId);
    try {
      const refinedTodos = await aiService.refineTodo(todoText);
      
      // 新しいサブタスクを作成（親To-Doは完了状態にしない）
      const newTodos = await Promise.all(
        refinedTodos.map(async (refinedTodo) => {
          return await createTodo(memoId, refinedTodo.text, false, refinedTodo.priority, todoId);
        })
      );
      
      onTodosUpdate([...todos, ...newTodos]);
    } catch (error) {
      console.error('To-Do細分化エラー:', error);
      alert('To-Doの細分化に失敗しました');
    } finally {
      setIsRefining(null);
    }
  };

  const handleEditTodo = (todoId: string, currentText: string) => {
    setEditingTodo(todoId);
    setEditingText(currentText);
  };

  const handleSaveEdit = async (todoId: string) => {
    if (editingText.trim()) {
      await updateTodo(todoId, editingText.trim(), false);
      setEditingTodo(null);
      setEditingText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingTodo(null);
    setEditingText('');
  };

  const handleDeleteTodo = async (todoId: string) => {
    if (window.confirm('このTo-Doを削除しますか？')) {
      await deleteTodo(todoId);
    }
  };

  const handleAddTodo = async () => {
    if (newTodoText.trim()) {
      await createTodo(memoId, newTodoText.trim(), false, newTodoPriority);
      setNewTodoText('');
      setNewTodoPriority('medium');
      setShowAddForm(false);
    }
  };

  const handleCancelAdd = () => {
    setNewTodoText('');
    setNewTodoPriority('medium');
    setShowAddForm(false);
  };

  const toggleCollapse = (todoId: string) => {
    const newCollapsed = new Set(collapsedTodos);
    if (newCollapsed.has(todoId)) {
      newCollapsed.delete(todoId);
    } else {
      newCollapsed.add(todoId);
    }
    setCollapsedTodos(newCollapsed);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 dark:text-red-400';
      case 'medium': return 'text-yellow-600 dark:text-yellow-400';
      case 'low': return 'text-green-600 dark:text-green-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  // 階層構造のTo-Doアイテムを表示する再帰的コンポーネント
  const TodoItem: React.FC<{ 
    todo: HierarchicalTodo; 
    level: number;
  }> = ({ todo, level }) => {
    const hasChildren = todo.children && todo.children.length > 0;
    const isCollapsed = collapsedTodos.has(todo.id);
    const getIndentStyle = (level: number) => {
      if (level === 0) return '';
      if (level === 1) return 'ml-6';
      if (level === 2) return 'ml-12';
      if (level === 3) return 'ml-18';
      return 'ml-24';
    };

    return (
      <div className={level > 0 ? 'border-l-2 border-gray-200 dark:border-gray-700 ml-4' : ''}>
        <div
          className={`group relative p-4 rounded-lg border transition-all duration-200 ${
            todo.completed
              ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-75'
              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-sm'
          } ${getIndentStyle(level)}`}
        >
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={(e) => handleToggleTodo(todo.id, e.target.checked)}
              className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded transition-colors duration-200"
            />
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start space-x-2">
                {/* 折りたたみボタン */}
                {hasChildren && (
                  <button
                    onClick={() => toggleCollapse(todo.id)}
                    className="mt-0.5 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-200"
                  >
                    <svg 
                      className={`h-4 w-4 text-gray-500 dark:text-gray-400 transform transition-transform duration-200 ${isCollapsed ? '' : 'rotate-90'}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}
                {!hasChildren && <div className="w-6" />} {/* スペーサー */}
                
                <span className={`mt-0.5 ${getPriorityColor(todo.priority)}`}>
                  {getPriorityIcon(todo.priority)}
                </span>
                <div className="flex-1">
                  {editingTodo === todo.id ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSaveEdit(todo.id);
                          } else if (e.key === 'Escape') {
                            handleCancelEdit();
                          }
                        }}
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleSaveEdit(todo.id)}
                          className="px-3 py-1 text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded hover:bg-green-200 dark:hover:bg-green-800 transition-colors duration-200"
                        >
                          保存
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
                        >
                          キャンセル
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        <p className={`text-sm leading-relaxed ${
                          todo.completed
                            ? 'line-through text-gray-500 dark:text-gray-400'
                            : 'text-gray-900 dark:text-gray-100'
                        }`}>
                          {todo.text}
                        </p>
                        {hasChildren && (
                          <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                            {todo.children.length}件
                          </span>
                        )}
                      </div>
                      
                      {!todo.completed && (
                        <div className="mt-3 flex items-center space-x-2">
                          {level === 0 && (
                            <button
                              onClick={() => handleRefineTodo(todo.id, todo.text)}
                              disabled={isRefining === todo.id}
                              className="inline-flex items-center space-x-1 text-xs px-3 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors duration-200 disabled:opacity-50"
                            >
                              {isRefining === todo.id ? (
                                <>
                                  <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-600"></div>
                                  <span>細分化中...</span>
                                </>
                              ) : (
                                <>
                                  <span>🔧</span>
                                  <span>さらに細かく</span>
                                </>
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleEditTodo(todo.id, todo.text)}
                            className="inline-flex items-center space-x-1 text-xs px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
                          >
                            <span>✏️</span>
                            <span>編集</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTodo(todo.id)}
                            className="inline-flex items-center space-x-1 text-xs px-3 py-1.5 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-full hover:bg-red-200 dark:hover:bg-red-800 transition-colors duration-200"
                          >
                            <span>🗑️</span>
                            <span>削除</span>
                          </button>
                          {onAddToCalendar && (
                            <button
                              onClick={() => onAddToCalendar(todo)}
                              className="inline-flex items-center space-x-1 text-xs px-3 py-1.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full hover:bg-green-200 dark:hover:bg-green-800 transition-colors duration-200"
                            >
                              <span>📅</span>
                              <span>カレンダーに追加</span>
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* 子To-Doを再帰的に表示 */}
        {hasChildren && !isCollapsed && (
          <div className="mt-2 space-y-2">
            {todo.children.map((child) => (
              <TodoItem key={child.id} todo={{ ...child, children: child.children || [] }} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  if (todos.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
        <p>To-Doリストがありません</p>
        <p className="text-sm mt-1">AI機能でメモから自動生成できます</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 新しいTo-Do追加フォーム */}
      {showAddForm && (
        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
          <div className="space-y-3">
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="新しいTo-Doを入力..."
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddTodo();
                } else if (e.key === 'Escape') {
                  handleCancelAdd();
                }
              }}
            />
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600 dark:text-gray-400">優先度:</label>
                <select
                  value={newTodoPriority}
                  onChange={(e) => setNewTodoPriority(e.target.value as 'low' | 'medium' | 'high')}
                  className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                </select>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleAddTodo}
                  className="px-3 py-1 text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded hover:bg-green-200 dark:hover:bg-green-800 transition-colors duration-200"
                >
                  追加
                </button>
                <button
                  onClick={handleCancelAdd}
                  className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
                >
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 既存のTo-Doリスト */}
      {buildHierarchy.map((todo) => (
        <TodoItem key={todo.id} todo={todo} level={0} />
      ))}

      {/* To-Do追加ボタン */}
      {!showAddForm && (
        <div className="flex justify-center">
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 text-sm bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-lg hover:bg-primary-200 dark:hover:bg-primary-800 transition-colors duration-200"
          >
            <span>➕</span>
            <span>新しいTo-Doを追加</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default TodoList;
