import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface CreateMemoModalProps {
  folderId: string | null;
}

const CreateMemoModal: React.FC<CreateMemoModalProps> = ({ folderId }) => {
  const { createMemo } = useApp();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;

    setIsLoading(true);
    try {
      await createMemo(title.trim() || '無題のメモ', content.trim(), folderId);
      setTitle('');
      setContent('');
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to create memo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen && titleRef.current) {
      titleRef.current.focus();
    }
  }, [isOpen]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn-primary flex items-center space-x-2"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span>新しいメモ</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                新しいメモを作成
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
              <div className="p-6 flex-1 flex flex-col">
                <div className="mb-4">
                  <label htmlFor="memoTitle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    タイトル
                  </label>
                  <input
                    ref={titleRef}
                    id="memoTitle"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="input-field"
                    placeholder="メモのタイトルを入力してください（任意）"
                    disabled={isLoading}
                  />
                </div>
                
                <div className="flex-1 flex flex-col">
                  <label htmlFor="memoContent" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    内容
                  </label>
                  <textarea
                    id="memoContent"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="input-field flex-1 resize-none"
                    placeholder="メモの内容を入力してください"
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="btn-secondary"
                  disabled={isLoading}
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={(!title.trim() && !content.trim()) || isLoading}
                >
                  {isLoading ? '作成中...' : '作成'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default CreateMemoModal;
