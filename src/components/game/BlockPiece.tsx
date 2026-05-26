
import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  onDragStart?: (e: React.DragEvent, index: number) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  index: number;
  isGhost?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({ shape, onDragStart, onDragEnd, index, isGhost }) => {
  const size = 26; // Reduced slightly for preview slots

  const handleDragStart = (e: React.DragEvent) => {
    if (onDragStart) {
      onDragStart(e, index);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (onDragEnd) {
      onDragEnd(e);
    }
  };

  return (
    <div
      draggable={!isGhost}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={cn(
        "relative transition-transform cursor-grab active:cursor-grabbing hover:scale-105",
        isGhost && "opacity-50 grayscale pointer-events-none"
      )}
      style={{
        width: `${shape.width * size}px`,
        height: `${shape.height * size}px`,
      }}
    >
      {shape.blocks.map(([r, c], i) => (
        <div
          key={i}
          className="absolute block-unit"
          style={{
            top: `${r * size}px`,
            left: `${c * size}px`,
            width: `${size - 2}px`,
            height: `${size - 2}px`,
            margin: "1px",
          }}
        />
      ))}
    </div>
  );
};
