import { Group, Button } from '@mantine/core';
import type { Category } from '../types';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <Group gap="md" style={{ overflowX: 'auto', paddingBottom: 8 }}>
      {categories.map((category) => {
        const IconComponent = category.icon;
        return (
          <Button
            key={category.id}
            leftSection={<IconComponent size={16} />}
            variant={selectedCategory === category.id ? 'filled' : 'light'}
            color={selectedCategory === category.id ? 'dark' : 'gray'}
            onClick={() => onSelectCategory(category.id)}
            radius="md"
            style={{ whiteSpace: 'nowrap' }}
          >
            {category.name}
          </Button>
        );
      })}
    </Group>
  );
}

