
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
  // Balanced size to match grid cell proportions
  // Matrix cells are ~45px. Preview pieces should be scaled down.
  const UNIT_SIZE = isDragging ? 44 : 32; 

  return (
    <div
      className={cn(
        "relative transition-all duration-200 cursor-grab active:cursor-grabbing flex items-center justify-center",
        !isDragging && "hover:scale-110 active:scale-95"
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
            padding: '1px' // Thin gap for solid boundary feel
          }}
        >
          <div className={cn(
            "block-unit w-full h-full", 
            shape.color || 'primary'
          )} />
        </div>
      ))}
    </div>
  );
};
