'use client';

import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  index: number;
  isGhost?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({ shape, onDragStart, onDragEnd, index, isGhost }) => {
  // Use a fixed size for the preview area
  const size = 28; 

  const handleDragStart = (e: React.DragEvent) => {
    // Set a custom drag image to avoid the default ghosting behavior
    // but keep it subtle. We actually want the user to see the piece.
    e.dataTransfer.setData('piece-index', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    
    if (onDragStart) {
      onDragStart(e);
    }
  };

  return (
    <div
      draggable={!isGhost}
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "relative transition-all duration-200 cursor-grab active:cursor-grabbing hover:scale-110",
        isGhost && "opacity-40 pointer-events-none scale-95"
      )}
      style={{
        width: `${shape.width * size}px`,
        height: `${shape.height * size}px`,
      }}
    >
      {shape.blocks.map(([r, c], i) => (
        <div
          key={i}
          className="absolute block-unit"
          style={{
            top: `${r * size}px`,
            left: `${c * size}px`,
            width: `${size - 3}px`,
            height: `${size - 3}px`,
            margin: "1.5px",
          }}
        />
      ))}
    </div>
  );
};
