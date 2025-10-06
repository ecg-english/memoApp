import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import MemoList from './MemoList';
import MemoEditor from './MemoEditor';
import CreateMemoModal from './CreateMemoModal';

const MainContent: React.FC = () => {
  const { 
    currentFolder, 
    selectedMemo, 
    memos, 
    loadMemos, 
    folders,
    isLoading,
    error 
  } = useApp();

  const currentFolderName = currentFolder 
    ? folders.find(f => f.id === currentFolder)?.name || '不明なフォルダ'
    : 'すべてのメモ';

  const currentMemos = currentFolder 
    ? memos.filter(memo => memo.folderId === currentFolder)
    : memos;

  useEffect(() => {
    loadMemos(currentFolder);
  }, [currentFolder]);

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            エラーが発生しました
          </h3>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex min-h-0 lg:h-full">
      {/* メモリスト */}
      <div className="w-full lg:w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col min-h-0 lg:h-full">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {currentFolderName}
            </h2>
            <CreateMemoModal folderId={currentFolder} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {currentMemos.length} 件のメモ
          </p>
        </div>
        
        <div className="flex-1 overflow-y-auto min-h-0">
          {isLoading ? (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : (
            <MemoList memos={currentMemos} />
          )}
        </div>
      </div>

      {/* メモエディター */}
      <div className="hidden lg:flex flex-1 flex-col min-h-0 h-full">
        {selectedMemo ? (
          <MemoEditor />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="text-center">
              <svg className="h-16 w-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                メモを選択してください
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                左側のリストからメモを選択するか、新しいメモを作成してください
              </p>
            </div>
          </div>
        )}
      </div>

      {/* モバイル用メモエディター */}
      {selectedMemo && (
        <div className="lg:hidden fixed inset-0 bg-white dark:bg-gray-800 z-50 overflow-y-auto">
          <MemoEditor />
        </div>
      )}
    </div>
  );
};

export default MainContent;
