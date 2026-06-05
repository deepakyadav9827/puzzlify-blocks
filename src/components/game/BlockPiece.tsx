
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
  const size = 30; 

  return (
    <div
      className={cn(
        "relative transition-transform duration-200 cursor-grab active:cursor-grabbing",
        !isDragging && "hover:scale-105"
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
            width: `${size - 4}px`,
            height: `${size - 4}px`,
            margin: "2px",
          }}
        />
      ))}
    </div>
  );
};
