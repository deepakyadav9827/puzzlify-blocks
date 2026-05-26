import React from 'react';
import { Shape } from '@/lib/game-logic';
import { cn } from '@/lib/utils';

interface BlockPieceProps {
  shape: Shape;
  onDragStart?: (e: React.DragEvent, index: number) => void;
  index: number;
  isGhost?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({ shape, onDragStart, index, isGhost }) => {
  const size = 30; // Unit size in px

  const handleDragStart = (e: React.DragEvent) => {
    if (onDragStart) {
      // Set preview image to empty or custom if needed
      const img = new Image();
      img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      e.dataTransfer.setDragImage(img, 0, 0);
      onDragStart(e, index);
    }
  };

  return (
    <div
      draggable={!isGhost}
      onDragStart={handleDragStart}
      className={cn(
        "relative transition-transform cursor-grab active:cursor-grabbing hover:scale-105",
        isGhost && "opacity-50 grayscale pointer-events-none"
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
            width: `${size - 2}px`,
            height: `${size - 2}px`,
            margin: "1px",
          }}
        />
      ))}
    </div>
  );
};
