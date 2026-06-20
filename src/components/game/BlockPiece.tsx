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
  // Balanced size for grid alignment and piece visibility
  const UNIT_SIZE = isDragging ? 38 : 34; 

  return (
    <div
      className={cn(
        "relative transition-all duration-200 cursor-grab active:cursor-grabbing",
        !isDragging && "hover:scale-105 active:scale-95"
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
            padding: '2px' // Balanced padding for 3D units gap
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