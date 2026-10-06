'use client';

import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  index: number;
  isDragging?: boolean;
  blockColor?: string;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({
  shape,
  index,
  isDragging,
  blockColor,
}) => {
  // Mobile-optimized unit sizes - Reduced for compact mobile layout
  // tray (20px) for compactness, grid/drag (40px) to match refined matrix scale
  const UNIT_SIZE = isDragging ? 40 : 20; 

  return (
    <div
      className={cn(
        "relative transition-all duration-200 flex items-center justify-center",
        isDragging && "z-[1000]"
      )}
      style={{
        width: `${shape.width * UNIT_SIZE}px`,
        height: `${shape.height * UNIT_SIZE}px`,
        touchAction: 'none'
      }}
    >
      {shape.blocks.map(([r, c], i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: `${r * UNIT_SIZE}px`,
            left: `${c * UNIT_SIZE}px`,
            width: `${UNIT_SIZE}px`,
            height: `${UNIT_SIZE}px`,
            padding: '1px'
          }}
        >
          <div
  className="block-unit w-full h-full"
  style={{
    background: `linear-gradient(145deg, ${blockColor}, ${blockColor})`,
  }}
/>
        </div>
      ))}
    </div>
  );
};
