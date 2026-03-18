import { Button } from '@mantine/core';
import { CaretUp, CaretDown, PencilSimple, Trash } from '@phosphor-icons/react';
import type { FormField } from './types';

interface FieldListItemProps {
  field: FormField;
  index: number;
  totalFields: number;
  fieldTypeOptions: Array<{ value: string; label: string }>;
  onMove: (index: number, direction: 'up' | 'down') => void;
  onEdit: (field: FormField) => void;
  onDelete: (fieldId: string) => void;
}

export function FieldListItem({
  field,
  index,
  totalFields,
  fieldTypeOptions,
  onMove,
  onEdit,
  onDelete,
}: FieldListItemProps) {
  return (
    <div className="p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors group">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-slate-800">{field.label}</span>
          {field.required && (
            <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-md">
              必填
            </span>
          )}
          <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-md">
            {fieldTypeOptions.find(t => t.value === field.type)?.label}
          </span>
        </div>

        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            onClick={() => onMove(index, 'up')}
            disabled={index === 0}
            variant="subtle"
            size="xs"
            leftSection={<CaretUp size={14} />}
            styles={{
              root: {
                borderRadius: '8px',
                padding: '4px 8px',
              },
            }}
          >
            上移
          </Button>
          <Button
            onClick={() => onMove(index, 'down')}
            disabled={index === totalFields - 1}
            variant="subtle"
            size="xs"
            leftSection={<CaretDown size={14} />}
            styles={{
              root: {
                borderRadius: '8px',
                padding: '4px 8px',
              },
            }}
          >
            下移
          </Button>
          <Button
            onClick={() => onEdit(field)}
            variant="light"
            color="blue"
            size="xs"
            leftSection={<PencilSimple size={14} />}
            styles={{
              root: {
                borderRadius: '8px',
                padding: '4px 12px',
              },
            }}
          >
            编辑
          </Button>
          <Button
            onClick={() => onDelete(field.id)}
            variant="light"
            color="red"
            size="xs"
            leftSection={<Trash size={14} />}
            styles={{
              root: {
                borderRadius: '8px',
                padding: '4px 12px',
              },
            }}
          >
            删除
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-slate-500 text-xs">
        {field.placeholder && <span>{field.placeholder}</span>}
        {field.options && field.options.length > 0 && (
          <>
            {field.placeholder && <span>•</span>}
            <span>{field.options.length} 个选项</span>
          </>
        )}
      </div>
    </div>
  );
}

