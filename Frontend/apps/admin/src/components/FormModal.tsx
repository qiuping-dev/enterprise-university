import type { ReactNode } from "react";
import {
  Modal,
  Stack,
  Button,
  Group,
  TextInput,
  Select,
  Textarea,
  Checkbox,
  Paper,
  Text,
} from "@mantine/core";

// 字段类型定义
export type FieldType = "text" | "email" | "select" | "textarea" | "checkbox-group";

// 字段配置接口
export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  // Select 字段配置
  selectData?: Array<{ value: string; label: string }>;
  searchable?: boolean;
  // Textarea 配置
  rows?: number;
  // Checkbox Group 配置
  checkboxItems?: Array<{ id: string; label: string }>;
  checkboxTitle?: string;
}

// FormModal 属性接口
export interface FormModalProps<T = Record<string, any>> {
  opened: boolean;
  onClose: () => void;
  title: string;
  fields: FieldConfig[];
  formData: T;
  onFormChange: (data: T) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  isEditing?: boolean;
  size?: string;
  submitLabel?: string;
  cancelLabel?: string;
}

export function FormModal<T extends Record<string, any>>({
  opened,
  onClose,
  title,
  fields,
  formData,
  onFormChange,
  onSubmit,
  onCancel,
  isEditing = false,
  size = "lg",
  submitLabel,
  cancelLabel = "取消",
}: FormModalProps<T>) {
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onClose();
  };

  const renderField = (field: FieldConfig): ReactNode => {
    const value = formData[field.key];

    switch (field.type) {
      case "text":
        return (
          <TextInput
            key={field.key}
            label={field.label}
            placeholder={field.placeholder}
            value={value || ""}
            onChange={(e) =>
              onFormChange({ ...formData, [field.key]: e.target.value })
            }
            required={field.required}
          />
        );

      case "email":
        return (
          <TextInput
            key={field.key}
            label={field.label}
            type="email"
            placeholder={field.placeholder}
            value={value || ""}
            onChange={(e) =>
              onFormChange({ ...formData, [field.key]: e.target.value })
            }
            required={field.required}
          />
        );

      case "select":
        return (
          <Select
            key={field.key}
            label={field.label}
            placeholder={field.placeholder}
            value={value || ""}
            onChange={(val) =>
              onFormChange({ ...formData, [field.key]: val || "" })
            }
            data={field.selectData || []}
            searchable={field.searchable}
            required={field.required}
          />
        );

      case "textarea":
        return (
          <Textarea
            key={field.key}
            label={field.label}
            placeholder={field.placeholder}
            value={value || ""}
            onChange={(e) =>
              onFormChange({ ...formData, [field.key]: e.target.value })
            }
            rows={field.rows || 3}
            required={field.required}
          />
        );

      case "checkbox-group":
        const checkboxValue = value || [];
        return (
          <div key={field.key}>
            {field.checkboxTitle && (
              <Text size="sm" fw={500} mb="xs">
                {field.checkboxTitle}
              </Text>
            )}
            <Paper p="md" withBorder style={{ maxHeight: 300, overflowY: "auto" }}>
              <Stack gap="xs">
                {field.checkboxItems?.map((item) => (
                  <Checkbox
                    key={item.id}
                    label={item.label}
                    checked={checkboxValue.includes(item.id)}
                    onChange={(e) => {
                      const currentValue = checkboxValue as string[];
                      if (e.currentTarget.checked) {
                        onFormChange({
                          ...formData,
                          [field.key]: [...currentValue, item.id],
                        });
                      } else {
                        onFormChange({
                          ...formData,
                          [field.key]: currentValue.filter((id) => id !== item.id),
                        });
                      }
                    }}
                  />
                ))}
              </Stack>
            </Paper>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Modal opened={opened} onClose={handleCancel} title={title} size={size}>
      <Stack gap="md">
        {fields.map((field) => renderField(field))}
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={handleCancel}>
            {cancelLabel}
          </Button>
          <Button onClick={onSubmit}>
            {submitLabel || (isEditing ? "保存" : "添加")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

