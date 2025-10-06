import React, { useState } from 'react';
import { Folder } from '../types';
import { useApp } from '../context/AppContext';
import CreateFolderModal from './CreateFolderModal';
import EditFolderModal from './EditFolderModal';

interface FolderItemProps {
  folder: Folder;
  level?: number;
}

const FolderItem: React.FC<FolderItemProps> = ({ folder, level = 0 }) => {
  const { folders, currentFolder, setCurrentFolder, deleteFolder } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);

  const childFolders = folders.filter(f => f.parentId === folder.id);
  const hasChildren = childFolders.length > 0;

  const handleClick = () => {
    setCurrentFolder(folder.id);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowContextMenu(true);
  };

  const handleDelete = async () => {
    if (window.confirm(`フォルダ「${folder.name}」を削除しますか？`)) {
      await deleteFolder(folder.id);
    }
    setShowContextMenu(false);
  };

  const handleCreateSubfolder = () => {
    setShowCreateModal(true);
    setShowContextMenu(false);
  };

  const handleEdit = () => {
    setShowEditModal(true);
    setShowContextMenu(false);
  };

  return (
    <>
      <div
        className={`sidebar-item ${currentFolder === folder.id ? 'active' : ''}`}
        style={{ paddingLeft: `${12 + level * 16}px` }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        <button
          onClick={handleToggle}
          className="mr-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
          disabled={!hasChildren}
        >
          {hasChildren ? (
            <svg
              className={`h-4 w-4 transition-transform duration-200 ${
                isExpanded ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <div className="w-4 h-4" />
          )}
        </button>
        
        <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
        
        <span className="flex-1 truncate">{folder.name}</span>
      </div>

      {isExpanded && hasChildren && (
        <div>
          {childFolders.map(childFolder => (
            <FolderItem key={childFolder.id} folder={childFolder} level={level + 1} />
          ))}
        </div>
      )}

      {showContextMenu && (
        <div className="fixed inset-0 z-50" onClick={() => setShowContextMenu(false)}>
          <div className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 min-w-[160px]">
            <button
              onClick={handleEdit}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>名前を変更</span>
            </button>
            <button
              onClick={handleCreateSubfolder}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>サブフォルダを作成</span>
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

      {showCreateModal && (
        <CreateFolderModal
          onClose={() => setShowCreateModal(false)}
          parentId={folder.id}
        />
      )}

      {showEditModal && (
        <EditFolderModal
          folder={folder}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
};

export default FolderItem;
