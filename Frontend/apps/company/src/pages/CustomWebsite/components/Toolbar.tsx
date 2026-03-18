import React from 'react';

interface ToolbarProps {
  onUndo?: () => void;
  onRedo?: () => void;
  onPreview?: () => void;
  onSaveDraft?: () => void;
  onPublish?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onUndo,
  onRedo,
  onPreview,
  onSaveDraft,
  onPublish,
  canUndo = false,
  canRedo = false,
}) => {

  return (
    <div
      style={{
        height: '56px',
        backgroundColor: '#1890ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: '0 24px',
        color: '#fff',
      }}
    >
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button
          onClick={onUndo}
          disabled={!canUndo}
          style={{
            padding: '6px 16px',
            backgroundColor: 'transparent',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '4px',
            color: '#fff',
            cursor: canUndo ? 'pointer' : 'not-allowed',
            opacity: canUndo ? 1 : 0.5,
            fontSize: '14px',
          }}
        >
          撤销
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          style={{
            padding: '6px 16px',
            backgroundColor: 'transparent',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '4px',
            color: '#fff',
            cursor: canRedo ? 'pointer' : 'not-allowed',
            opacity: canRedo ? 1 : 0.5,
            fontSize: '14px',
          }}
        >
          重做
        </button>
        <button
          onClick={onPreview}
          style={{
            padding: '6px 16px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '4px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          预览
        </button>
        <button
          onClick={onSaveDraft}
          style={{
            padding: '6px 16px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '4px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          保存草稿
        </button>
        <button
          onClick={onPublish}
          style={{
            padding: '6px 16px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '4px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          发布
        </button>
      </div>
    </div>
  );
};

