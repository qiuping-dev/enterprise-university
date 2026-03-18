import { useState } from 'react';
import { Stack, Group, Text, Paper, Button, Badge } from '@mantine/core';
import { DotsSixVertical, X } from '@phosphor-icons/react';
import type { ProcessStep } from './types';

interface ProcessOrderEditorProps {
  processOrder: ProcessStep[];
  isExam: boolean;
  isPaid: boolean;
  onChange: (order: ProcessStep[]) => void;
}

const stepLabels: Record<ProcessStep, string> = {
  exam: '考试',
  payment: '付费',
};

const stepColors: Record<ProcessStep, string> = {
  exam: 'blue',
  payment: 'green',
};

export function ProcessOrderEditor({
  processOrder,
  isExam: _isExam,
  isPaid: _isPaid,
  onChange,
}: ProcessOrderEditorProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);


  // 处理拖拽开始
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', index.toString());
  };

  // 处理拖拽悬停
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  // 处理拖拽离开
  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  // 处理拖拽结束
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // 处理放置
  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newOrder = [...processOrder];
    const [removed] = newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, removed);
    onChange(newOrder);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // 移除步骤
  const handleRemove = (index: number) => {
    const newOrder = processOrder.filter((_, i) => i !== index);
    onChange(newOrder);
  };

  return (
    <Stack gap="sm">
      <Text size="sm" fw={500} c="gray.7">
        流程顺序配置
      </Text>
      <Text size="xs" c="dimmed">
        拖拽调整顺序，顺序决定了用户端执行的先后顺序
      </Text>

      {/* 当前流程顺序 */}
      <div className="space-y-2">
        {processOrder.length === 0 ? (
          <Paper p="md" withBorder style={{ backgroundColor: '#f8f9fa' }}>
            <Text size="sm" c="dimmed" ta="center">
              暂无流程步骤，请从下方添加
            </Text>
          </Paper>
        ) : (
          processOrder.map((step, index) => (
            <Paper
              key={`${step}-${index}`}
              p="sm"
              withBorder
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDragEnd={handleDragEnd}
              onDrop={(e) => handleDrop(e, index)}
              style={{
                cursor: 'move',
                backgroundColor: dragOverIndex === index ? '#e3f2fd' : 'white',
                borderColor: dragOverIndex === index ? '#2196f3' : '#e9ecef',
                transition: 'all 0.2s ease',
                opacity: draggedIndex === index ? 0.5 : 1,
              }}
            >
              <Group gap="sm" align="center">
                <DotsSixVertical size={18} style={{ color: '#adb5bd', cursor: 'grab' }} />
                <Badge color={stepColors[step]} variant="light" size="lg">
                  {stepLabels[step]}
                </Badge>
                <Text size="sm" c="gray.7" style={{ flex: 1 }}>
                  {index === 0 ? '第一步' : index === 1 ? '第二步' : `第${index + 1}步`}
                </Text>
                <Button
                  variant="subtle"
                  color="red"
                  size="xs"
                  onClick={() => handleRemove(index)}
                  leftSection={<X size={14} />}
                >
                  移除
                </Button>
              </Group>
            </Paper>
          ))
        )}
      </div>

    </Stack>
  );
}

