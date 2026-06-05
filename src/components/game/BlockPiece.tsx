
'use client';

import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  index: number;
  onPointerDown?: (e: React.PointerEvent) => void;
  isDragging?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({ shape, onPointerDown, index, isDragging }) => {
  const size = 30; 

  const handlePointerDown = (e: React.PointerEvent) => {
    if (onPointerDown) {
      onPointerDown(e);
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      className={cn(
        "relative transition-all duration-300 cursor-grab active:cursor-grabbing hover:scale-105",
        isDragging && "opacity-20 scale-90"
      )}
      style={{
        width: `${shape.width * size}px`,
        height: `${shape.height * size}px`,
        touchAction: 'none' // Critical for mobile touch interaction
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
