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
  // Fixed size for selection area to prevent fragmentation
  const size = isDragging ? 38 : 30; 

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
          className="absolute"
          style={{
            top: `${r * size}px`,
            left: `${c * size}px`,
            width: `${size}px`,
            height: `${size}px`,
          }}
        >
          <div className={cn("block-unit", shape.color || "primary")} />
        </div>
      ))}
    </div>
  );
};