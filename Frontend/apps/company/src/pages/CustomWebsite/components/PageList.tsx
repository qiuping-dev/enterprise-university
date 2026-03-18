import React, { useState } from 'react';
import { Plus, Trash } from '@phosphor-icons/react';
import type { PageConfig } from '../types';
import { ConfirmModal } from '../../../components/ConfirmModal';

interface PageListProps {
  pages: PageConfig[];
  currentPageId: string;
  onPageSwitch: (pageId: string) => void;
  onAddPage: (name: string) => void;
  onDeletePage: (pageId: string) => void;
  onRenamePage: (pageId: string, newName: string) => void;
}

export const PageList: React.FC<PageListProps> = ({
  pages,
  currentPageId,
  onPageSwitch,
  onAddPage,
  onDeletePage,
  onRenamePage,
}) => {
  const [showAddPageInput, setShowAddPageInput] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [deleteConfirmOpened, setDeleteConfirmOpened] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<{ id: string; name: string } | null>(null);
  const [hoveredPageId, setHoveredPageId] = useState<string | null>(null);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleDeletePageClick = (pageId: string, pageName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // 至少保留一个页面
    if (pages.length <= 1) {
      return;
    }
    setPageToDelete({ id: pageId, name: pageName });
    setDeleteConfirmOpened(true);
  };

  const handleConfirmDelete = () => {
    if (pageToDelete) {
      onDeletePage(pageToDelete.id);
      setPageToDelete(null);
    }
    setDeleteConfirmOpened(false);
  };

  const handleCancelDelete = () => {
    setDeleteConfirmOpened(false);
    setPageToDelete(null);
  };

  const handleAddPage = () => {
    if (newPageName.trim() && onAddPage) {
      onAddPage(newPageName.trim());
      setNewPageName('');
      setShowAddPageInput(false);
    }
  };

  // 开始编辑页面名称
  const handleStartEditing = (pageId: string, currentName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPageId(pageId);
    setEditingName(currentName);
  };

  // 保存编辑的页面名称
  const handleSaveEdit = () => {
    if (editingPageId && editingName.trim()) {
      onRenamePage(editingPageId, editingName.trim());
    }
    setEditingPageId(null);
    setEditingName('');
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingPageId(null);
    setEditingName('');
  };

  return (
    <div
      style={{
        width: '160px',
        backgroundColor: '#f5f5f5',
        borderRight: '1px solid #e0e0e0',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          backgroundColor: '#fff',
          fontSize: '14px',
          fontWeight: '500',
          color: '#333',
        }}
      >
        页面列表
      </div>
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '8px',
        }}
      >
        {pages.map((page) => (
          <div
            key={page.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              marginBottom: '4px',
              backgroundColor: currentPageId === page.id ? '#1890ff' : '#fff',
              border: `1px solid ${currentPageId === page.id ? '#1890ff' : '#e0e0e0'}`,
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onClick={() => onPageSwitch(page.id)}
            onMouseEnter={(e) => {
              setHoveredPageId(page.id);
              if (currentPageId !== page.id) {
                e.currentTarget.style.backgroundColor = '#f0f0f0';
              }
            }}
            onMouseLeave={(e) => {
              setHoveredPageId(null);
              if (currentPageId !== page.id) {
                e.currentTarget.style.backgroundColor = '#fff';
              }
            }}
          >
            {editingPageId === page.id ? (
              <input
                type="text"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSaveEdit();
                  } else if (e.key === 'Escape') {
                    handleCancelEdit();
                  }
                }}
                onClick={(e) => e.stopPropagation()}
                autoFocus
                style={{
                  flex: 1,
                  fontSize: '13px',
                  padding: '2px 4px',
                  border: '1px solid #1890ff',
                  borderRadius: '2px',
                  outline: 'none',
                  backgroundColor: '#fff',
                  color: '#333',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            ) : (
              <span
                onDoubleClick={(e) => handleStartEditing(page.id, page.name, e)}
                style={{
                  flex: 1,
                  fontSize: '13px',
                  color: currentPageId === page.id ? '#fff' : '#333',
                  fontWeight: currentPageId === page.id ? '500' : 'normal',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  cursor: 'text',
                }}
                title="双击修改名称"
              >
                {page.name}
              </span>
            )}
            {pages.length > 1 && hoveredPageId === page.id && editingPageId !== page.id && (
              <button
                onClick={(e) => handleDeletePageClick(page.id, page.name, e)}
                style={{
                  padding: '4px',
                  marginLeft: '8px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: currentPageId === page.id ? '#fff' : '#666',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0.8,
                  transition: 'opacity 0.2s',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '0.8';
                }}
                title="删除页面"
              >
                <Trash size={14} weight="bold" color="red" />
              </button>
            )}
          </div>
        ))}
      </div>
      <div
        style={{
          padding: '12px',
          borderTop: '1px solid #e0e0e0',
          backgroundColor: '#fff',
        }}
      >
        {showAddPageInput ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="text"
              value={newPageName}
              onChange={(e) => setNewPageName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddPage();
                } else if (e.key === 'Escape') {
                  setShowAddPageInput(false);
                  setNewPageName('');
                }
              }}
              placeholder="页面名称"
              autoFocus
              style={{
                padding: '6px 8px',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                fontSize: '13px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={handleAddPage}
                style={{
                  flex: 1,
                  padding: '4px 8px',
                  backgroundColor: '#1890ff',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                确定
              </button>
              <button
                onClick={() => {
                  setShowAddPageInput(false);
                  setNewPageName('');
                }}
                style={{
                  flex: 1,
                  padding: '4px 8px',
                  backgroundColor: 'transparent',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  color: '#666',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddPageInput(true)}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: '#1890ff',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
            title="添加页面"
          >
            <Plus size={16} weight="bold" />
            添加页面
          </button>
        )}
      </div>
      <ConfirmModal
        opened={deleteConfirmOpened}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="确认删除页面"
        message={`确定要删除页面"${pageToDelete?.name}"吗？此操作不可撤销。`}
        confirmText="确定删除"
        cancelText="取消"
        confirmColor="red"
      />
    </div>
  );
};

