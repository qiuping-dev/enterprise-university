import React from 'react';
import type { ComponentConfig } from '../../types';
import { ComponentType } from '../../types';
import { Navigation } from './Navigation';
import { Slideshow } from './Slideshow';
import { Image } from './Image';
import { Text } from './Text';
import { ImageText } from './ImageText';
import { Album } from './Album';
import { GridLayout } from './GridLayout';
import { Button } from './Button';
import { FullscreenPage } from './FullscreenPage';

interface BaseComponentProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
  onConfigChange?: (config: ComponentConfig) => void;
}

export const BaseComponent: React.FC<BaseComponentProps> = ({
  config,
  isSelected,
  onClick,
  onConfigChange,
}) => {
  switch (config.type) {
    case ComponentType.NAVIGATION:
      return (
        <Navigation
          config={config}
          isSelected={isSelected}
          onClick={onClick}
          onConfigChange={onConfigChange}
        />
      );
    case ComponentType.SLIDESHOW:
      return (
        <Slideshow
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.IMAGE:
      return (
        <Image
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.TEXT:
      return (
        <Text
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.IMAGE_TEXT:
      return (
        <ImageText
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.ALBUM:
      return (
        <Album
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.GRID_LAYOUT:
      return (
        <GridLayout
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.BUTTON:
      return (
        <Button
          config={config}
          isSelected={isSelected}
          onClick={onClick}
        />
      );
    case ComponentType.FULLSCREEN_PAGE:
      return (
        <FullscreenPage
          config={config}
          isSelected={isSelected}
          onClick={onClick}
          onConfigChange={onConfigChange}
        />
      );
    default:
      return null;
  }
};
