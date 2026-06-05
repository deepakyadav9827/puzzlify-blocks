'use client';

import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  index: number;
  isDragging?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({ shape, onDragStart, onDragEnd, index, isDragging }) => {
  const size = 30; 

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('piece-index', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    
    // Create an invisible drag image to prevent native ghosting while we handle it in React
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    e.dataTransfer.setDragImage(img, 0, 0);

    if (onDragStart) {
      onDragStart(e);
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "relative transition-all duration-300 cursor-grab active:cursor-grabbing hover:scale-110",
        isDragging && "opacity-20 scale-90"
      )}
      style={{
        width: `${shape.width * size}px`,
        height: `${shape.height * size}px`,
      }}
    >
      {shape.blocks.map(([r, c], i) => (
        <div
          key={i}
          className={cn("absolute block-unit", shape.color || "primary")}
          style={{
            top: `${r * size}px`,
            left: `${c * size}px`,
            width: `${size - 4}px`,
            height: `${size - 4}px`,
            margin: "2px",
          }}
        />
      ))}
    </div>
  );
};
