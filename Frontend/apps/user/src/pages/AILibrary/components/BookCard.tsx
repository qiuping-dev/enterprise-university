import { Card, Image, Text, Group, ActionIcon, Box } from '@mantine/core';
import { Star } from '@phosphor-icons/react';
import type { Book } from '../types';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
  onToggleFavorite: (bookId: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export function BookCard({ book, onSelect, onToggleFavorite, size = 'md' }: BookCardProps) {
  const isLarge = size === 'lg';
  const imageHeight = isLarge ? 256 : 224;

  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="md"
      withBorder
      style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}
      onClick={() => onSelect(book)}
    >
      <Card.Section>
        <Box
          pos="relative"
          style={{
            height: imageHeight,
            width: '100%',
            overflow: 'hidden',
            backgroundColor: '#f3f4f6',
          }}
        >
          {book.cover ? (
            <Image
              src={book.cover}
              alt={book.title}
              height={imageHeight}
              fit="cover"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                transition: 'transform 0.5s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            />
          ) : null}
          <Box
            pos="absolute"
            top={12}
            right={12}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(book.id);
            }}
          >
            <ActionIcon
              variant="filled"
              color={book.isFavorite ? 'yellow' : 'gray'}
              size="md"
              radius="md"
              style={{
                backgroundColor: book.isFavorite
                  ? 'rgba(234, 179, 8, 0.9)'
                  : 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Star
                size={16}
                weight={book.isFavorite ? 'fill' : 'regular'}
                color={book.isFavorite ? '#fff' : '#6b7280'}
              />
            </ActionIcon>
          </Box>
        </Box>
      </Card.Section>

      <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: 12 }}>
        <Text
          fw={600}
          size={isLarge ? 'md' : 'sm'}
          lineClamp={2}
          style={{ minHeight: isLarge ? 48 : 40, marginBottom: 8 }}
        >
          {book.title}
        </Text>

        <Text size="xs" c="dimmed" truncate mb={12}>
          {book.organization}
        </Text>

        <Group justify="space-between" mt="auto">
          <Group gap={4}>
            <Star size={isLarge ? 16 : 12} weight="fill" color="#fbbf24" />
            <Text size={isLarge ? 'sm' : 'xs'} c="dimmed">
              {book.rating}
            </Text>
          </Group>
          <Text size={isLarge ? 'sm' : 'xs'} c="dimmed">
            {book.pages != null && book.pages > 0 ? `${book.pages} 页` : '-- 页'}
          </Text>
        </Group>
      </Box>
    </Card>
  );
}

