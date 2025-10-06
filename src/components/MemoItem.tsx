import React, { useState } from 'react';
import { Memo } from '../types';
import { useApp } from '../context/AppContext';
import MoveMemoModal from './MoveMemoModal';

interface MemoItemProps {
  memo: Memo;
  isSelected: boolean;
  onClick: () => void;
}

const MemoItem: React.FC<MemoItemProps> = ({ memo, isSelected, onClick }) => {
  const { deleteMemo, folders } = useApp();
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);

  const folderName = memo.folderId 
    ? folders.find(f => f.id === memo.folderId)?.name || '不明なフォルダ'
    : null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return '今日';
    } else if (diffDays === 2) {
      return '昨日';
    } else if (diffDays <= 7) {
      return `${diffDays - 1}日前`;
    } else {
      return date.toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowContextMenu(true);
  };

  const handleDelete = async () => {
    if (window.confirm(`メモ「${memo.title}」を削除しますか？`)) {
      await deleteMemo(memo.id);
    }
    setShowContextMenu(false);
  };

  const handleMove = () => {
    setShowMoveModal(true);
    setShowContextMenu(false);
  };

  const preview = memo.content.length > 100 
    ? memo.content.substring(0, 100) + '...'
    : memo.content;

  return (
    <>
      <div
        className={`p-3 rounded-lg cursor-pointer transition-colors duration-200 border ${
          isSelected
            ? 'bg-primary-50 dark:bg-primary-900 border-primary-200 dark:border-primary-700'
            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
        }`}
        onClick={onClick}
        onContextMenu={handleContextMenu}
      >
        <div className="flex items-start justify-between mb-2">
          <h3 className={`font-medium text-sm truncate flex-1 ${
            isSelected 
              ? 'text-primary-900 dark:text-primary-100' 
              : 'text-gray-900 dark:text-gray-100'
          }`}>
            {memo.title || '無題のメモ'}
          </h3>
          <span className={`text-xs ml-2 ${
            isSelected 
              ? 'text-primary-600 dark:text-primary-400' 
              : 'text-gray-500 dark:text-gray-400'
          }`}>
            {formatDate(memo.updatedAt)}
          </span>
        </div>
        
        {preview && (
          <p className={`text-xs leading-relaxed ${
            isSelected 
              ? 'text-primary-700 dark:text-primary-300' 
              : 'text-gray-600 dark:text-gray-400'
          }`}>
            {preview}
          </p>
        )}
        
        {folderName && (
          <div className="mt-2 flex items-center">
            <svg className="h-3 w-3 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {folderName}
            </span>
          </div>
        )}
      </div>

      {showContextMenu && (
        <div className="fixed inset-0 z-50" onClick={() => setShowContextMenu(false)}>
          <div className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 min-w-[160px]">
            <button
              onClick={handleMove}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              <span>移動</span>
            </button>
            <button
              onClick={handleDelete}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600 dark:text-red-400 flex items-center space-x-2"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>削除</span>
            </button>
          </div>
        </div>
      )}

      {showMoveModal && (
        <MoveMemoModal
          memo={memo}
          onClose={() => setShowMoveModal(false)}
        />
      )}
    </>
  );
};

export default MemoItem;
