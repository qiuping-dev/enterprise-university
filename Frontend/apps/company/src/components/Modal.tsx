import { X } from '@phosphor-icons/react';
import { Modal as MantineModal } from '@mantine/core';

interface ModalProps {
  opened: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: string | number;
  maxHeight?: string;
}

export function Modal({ 
  opened, 
  onClose, 
  title, 
  children, 
  footer,
  size = 'max-w-2xl',
  maxHeight = 'max-h-[90vh]'
}: ModalProps) {
  return (
    <MantineModal
      opened={opened}
      onClose={onClose}
      centered
      size="lg"
      padding={0}
      withCloseButton={false}
      styles={{
        overlay: {
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          backdropFilter: 'blur(4px)',
        },
        content: {
          backgroundColor: 'transparent',
          boxShadow: 'none',
        },
        body: {
          padding: 0,
        },
      }}
    >
      <div className={`bg-white rounded-3xl shadow-2xl w-full ${size} ${maxHeight} overflow-hidden flex flex-col`}>
        {/* 头部 */}
        <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex items-center justify-between z-10">
          <h3 className="text-slate-800 text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 内容区域 */}
        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>

        {/* 底部按钮 */}
        {footer && (
          <div className="sticky bottom-0 bg-white border-t border-slate-100 p-6">
            {footer}
          </div>
        )}
      </div>
    </MantineModal>
  );
}

