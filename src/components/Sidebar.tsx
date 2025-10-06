import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import FolderItem from './FolderItem';
import CreateFolderModal from './CreateFolderModal';

interface SidebarProps {
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { folders, currentFolder, setCurrentFolder, isLoading } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const rootFolders = folders.filter(folder => folder.parentId === null);

  const handleRootClick = () => {
    setCurrentFolder(null);
    onClose(); // モバイルでフォルダ選択時にサイドバーを閉じる
  };

  return (
    <div className="w-64 lg:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-full btn-primary flex items-center justify-center space-x-2"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>フォルダを作成</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          <button
            onClick={handleRootClick}
            className={`w-full sidebar-item ${
              currentFolder === null ? 'active' : ''
            }`}
          >
            <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <span>すべてのメモ</span>
          </button>
        </div>

        {isLoading ? (
          <div className="p-4 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : (
          <div className="p-2">
            {rootFolders.map(folder => (
              <FolderItem key={folder.id} folder={folder} />
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateFolderModal
          onClose={() => setShowCreateModal(false)}
          parentId={null}
        />
      )}
    </div>
  );
};

export default Sidebar;
