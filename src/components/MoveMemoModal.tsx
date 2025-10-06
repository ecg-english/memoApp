import React, { useState } from 'react';
import { Memo, Folder } from '../types';
import { useApp } from '../context/AppContext';

interface MoveMemoModalProps {
  memo: Memo;
  onClose: () => void;
}

const MoveMemoModal: React.FC<MoveMemoModalProps> = ({ memo, onClose }) => {
  const { folders, moveMemo } = useApp();
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(memo.folderId);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFolderId === memo.folderId) {
      onClose();
      return;
    }

    setIsLoading(true);
    try {
      await moveMemo(memo.id, selectedFolderId);
      onClose();
    } catch (error) {
      console.error('Failed to move memo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const renderFolderTree = (folders: Folder[], parentId: string | null = null, level: number = 0): React.ReactNode => {
    const childFolders = folders.filter(folder => folder.parentId === parentId);
    
    return childFolders.map(folder => (
      <div key={folder.id}>
        <label className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
          <input
            type="radio"
            name="folder"
            value={folder.id}
            checked={selectedFolderId === folder.id}
            onChange={(e) => setSelectedFolderId(e.target.value)}
            className="mr-3"
          />
          <span style={{ paddingLeft: `${level * 16}px` }} className="flex items-center">
            <svg className="h-4 w-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            {folder.name}
          </span>
        </label>
        {renderFolderTree(folders, folder.id, level + 1)}
      </div>
    ));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            メモを移動
          </h2>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            「{memo.title || '無題のメモ'}」を移動先のフォルダを選択してください
          </p>
          
          <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
            <div className="max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg mb-4">
              <label className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                <input
                  type="radio"
                  name="folder"
                  value=""
                  checked={selectedFolderId === null}
                  onChange={() => setSelectedFolderId(null)}
                  className="mr-3"
                />
                <span className="flex items-center">
                  <svg className="h-4 w-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  すべてのメモ（フォルダなし）
                </span>
              </label>
              {renderFolderTree(folders)}
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
                disabled={isLoading}
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? '移動中...' : '移動'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MoveMemoModal;
