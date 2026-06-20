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
  // Use a strictly fixed size for rendering the pieces to avoid rounding fragmentation
  const UNIT_SIZE = isDragging ? 38 : 30; 

  return (
    <div
      className={cn(
        "relative transition-transform duration-200 cursor-grab active:cursor-grabbing",
        !isDragging && "hover:scale-110"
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
            padding: '1px' // Internal padding to create the gap effect while keeping external size fixed
          }}
        >
          <div className={cn("block-unit primary w-full h-full relative z-10", shape.color)} />
        </div>
      ))}
    </div>
  );
};
