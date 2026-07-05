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
  // Balanced scaling for tray (28px) and active grid/drag size (47px to match ghost precisely)
  const UNIT_SIZE = isDragging ? 47 : 28; 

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
            padding: '1px' // Tighter padding for perfect solid geometry matching the ghost preview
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
