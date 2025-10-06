import React from 'react';
import { Memo } from '../types';
import { useApp } from '../context/AppContext';
import MemoItem from './MemoItem';

interface MemoListProps {
  memos: Memo[];
}

const MemoList: React.FC<MemoListProps> = ({ memos }) => {
  const { selectedMemo, setSelectedMemo } = useApp();

  if (memos.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
        <svg className="h-12 w-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p>メモがありません</p>
        <p className="text-sm mt-1">新しいメモを作成してください</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      {memos
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .map(memo => (
          <MemoItem
            key={memo.id}
            memo={memo}
            isSelected={selectedMemo === memo.id}
            onClick={() => setSelectedMemo(memo.id)}
          />
        ))}
    </div>
  );
};

export default MemoList;
