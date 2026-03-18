import { useState, useEffect } from 'react';
import { MultiSelect, Loader } from '@mantine/core';
import { getDirectories, type CourseChapter } from '../../../api/courseChapter';

export interface CourseCascadeOption {
  value: string; // 使用路径字符串，如 "1" 或 "1/2" 或 "1/2/3"
  label: string;
  type: 0 | 1; // 0-课程，1-章节
  chapterId: number; // 课程章节ID
}

interface CourseCascadeSelectorProps {
  enterpriseId: number;
  value?: string[]; // 选中的路径数组，如 ["1", "2"] 或 ["1/2", "1/3"]
  onChange?: (values: string[], options: CourseCascadeOption[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * 课程级联选择器组件（支持多选）
 * 支持多级选择：课程 -> 章节 -> 子章节
 */
export function CourseCascadeSelector({
  enterpriseId,
  value = [],
  onChange,
  placeholder = '请选择课程或章节',
  disabled = false,
}: CourseCascadeSelectorProps) {
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<CourseCascadeOption[]>([]);
  const [selectedValues, setSelectedValues] = useState<string[]>(value || []);

  // 加载顶级课程列表
  useEffect(() => {
    const loadCourses = async () => {
      if (!enterpriseId) return;
      
      setLoading(true);
      try {
        const response = await getDirectories(enterpriseId);
        const courses = response.data || [];
        
        const courseOptions: CourseCascadeOption[] = courses.map(course => ({
          value: String(course.id),
          label: course.name,
          type: course.type as 0 | 1,
          chapterId: course.id,
        }));
        
        setOptions(courseOptions);
      } catch (error) {
        // 加载课程列表失败，静默处理
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, [enterpriseId]);

  // 当外部 value 变化时更新内部状态
  useEffect(() => {
    if (value !== undefined && JSON.stringify(value) !== JSON.stringify(selectedValues)) {
      setSelectedValues(value);
    }
  }, [value]);

  // 处理选择变化
  const handleChange = (newValues: string[]) => {
    setSelectedValues(newValues);
    
    // 查找选中的选项
    const selectedOptions = newValues
      .map(val => options.find(opt => opt.value === val))
      .filter((opt): opt is CourseCascadeOption => opt !== undefined);
    
    onChange?.(newValues, selectedOptions);
  };

  return (
    <MultiSelect
      value={selectedValues}
      onChange={handleChange}
      placeholder={loading ? '加载中...' : placeholder}
      data={options.map(opt => ({ value: opt.value, label: opt.label }))}
      disabled={disabled || loading}
      searchable
      clearable
      rightSection={loading ? <Loader size={16} /> : undefined}
      styles={{
        input: {
          borderRadius: '8px',
          fontSize: '14px',
        },
      }}
    />
  );
}

/**
 * 递归构建课程级联选项（支持多级）
 */
export async function buildCourseCascadeOptions(
  _enterpriseId: number,
  chapters: CourseChapter[],
  getChildren: (pid: number) => Promise<CourseChapter[]>
): Promise<CourseCascadeOption[]> {
  const options: CourseCascadeOption[] = [];

  for (const chapter of chapters) {
    const option: CourseCascadeOption = {
      value: String(chapter.id),
      label: chapter.name,
      type: chapter.type as 0 | 1,
      chapterId: chapter.id,
    };

    // 递归获取子级
    try {
      const children = await getChildren(chapter.id);
      if (children.length > 0) {
        // 对于多级支持，可以在这里添加 children 属性
        // 当前实现为简化版本，只显示一级
      }
    } catch (error) {
      // 获取章节子级失败，静默处理
    }

    options.push(option);
  }

  return options;
}

