import React, { useState, useEffect, useRef } from 'react';
import { Folder } from '../types';
import { useApp } from '../context/AppContext';

interface EditFolderModalProps {
  folder: Folder;
  onClose: () => void;
}

const EditFolderModal: React.FC<EditFolderModalProps> = ({ folder, onClose }) => {
  const { updateFolder } = useApp();
  const [name, setName] = useState(folder.name);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim() === folder.name) {
      onClose();
      return;
    }

    setIsLoading(true);
    try {
      await updateFolder(folder.id, name.trim());
      onClose();
    } catch (error) {
      console.error('Failed to update folder:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            フォルダ名を変更
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="folderName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                フォルダ名
              </label>
              <input
                ref={inputRef}
                id="folderName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={handleKeyDown}
                className="input-field"
                placeholder="フォルダ名を入力してください"
                disabled={isLoading}
              />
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
                disabled={!name.trim() || isLoading}
              >
                {isLoading ? '更新中...' : '更新'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditFolderModal;
