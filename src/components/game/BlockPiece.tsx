'use client';

import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  index: number;
  isDragging?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({ shape, index, isDragging }) => {
  // Balanced size for selection area and dragging
  const size = isDragging ? 42 : 34; 

  return (
    <div
      className={cn(
        "relative transition-transform duration-200 cursor-grab active:cursor-grabbing",
        !isDragging && "hover:scale-110"
      )}
      style={{
        width: `${shape.width * size}px`,
        height: `${shape.height * size}px`,
        touchAction: 'none'
      }}
    >
      {shape.blocks.map(([r, c], i) => (
        <div
          key={i}
          className={cn("absolute block-unit", shape.color || "primary")}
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