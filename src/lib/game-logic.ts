export type Grid = (number | null)[][];

export interface Shape {
  id: string;
  blocks: number[][]; // [row, col] relative to origin
  width: number;
  height: number;
}

export const SHAPES: Shape[] = [
  // Basic lines
  { id: '1x1', blocks: [[0, 0]], width: 1, height: 1 },
  { id: '1x2', blocks: [[0, 0], [1, 0]], width: 1, height: 2 },
  { id: '2x1', blocks: [[0, 0], [0, 1]], width: 2, height: 1 },
  { id: '1x3', blocks: [[0, 0], [1, 0], [2, 0]], width: 1, height: 3 },
  { id: '3x1', blocks: [[0, 0], [0, 1], [0, 2]], width: 3, height: 1 },
  { id: '1x4', blocks: [[0, 0], [1, 0], [2, 0], [3, 0]], width: 1, height: 4 },
  { id: '4x1', blocks: [[0, 0], [0, 1], [0, 2], [0, 3]], width: 4, height: 1 },
  { id: '1x5', blocks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], width: 1, height: 5 },
  { id: '5x1', blocks: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], width: 5, height: 1 },

  // Squares
  { id: '2x2', blocks: [[0, 0], [0, 1], [1, 0], [1, 1]], width: 2, height: 2 },
  { id: '3x3', blocks: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]], width: 3, height: 3 },

  // L Shapes
  { id: 'L-2x2-1', blocks: [[0, 0], [1, 0], [1, 1]], width: 2, height: 2 },
  { id: 'L-2x2-2', blocks: [[0, 1], [1, 1], [1, 0]], width: 2, height: 2 },
  { id: 'L-2x2-3', blocks: [[0, 0], [0, 1], [1, 1]], width: 2, height: 2 },
  { id: 'L-2x2-4', blocks: [[0, 0], [0, 1], [1, 0]], width: 2, height: 2 },
  
  { id: 'L-3x3-1', blocks: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], width: 3, height: 3 },
  { id: 'L-3x3-2', blocks: [[0, 2], [1, 2], [2, 2], [2, 1], [2, 0]], width: 3, height: 3 },
  { id: 'L-3x3-3', blocks: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], width: 3, height: 3 },
  { id: 'L-3x3-4', blocks: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], width: 3, height: 3 },

  // T, Z, S
  { id: 'T-small', blocks: [[0, 1], [1, 0], [1, 1], [1, 2]], width: 3, height: 2 },
  { id: 'T-vert', blocks: [[0, 0], [1, 0], [2, 0], [1, 1]], width: 2, height: 3 },
  { id: 'Z', blocks: [[0, 0], [0, 1], [1, 1], [1, 2]], width: 3, height: 2 },
  { id: 'S', blocks: [[0, 1], [0, 2], [1, 0], [1, 1]], width: 3, height: 2 },
  
  // Special / Complex
  { id: 'plus', blocks: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], width: 3, height: 3 },
  { id: 'corner-small', blocks: [[0, 0], [0, 1], [1, 0]], width: 2, height: 2 },
  { id: 'stair-left', blocks: [[0,0], [1,0], [1,1], [2,1]], width: 2, height: 3 },
  { id: 'stair-right', blocks: [[0,1], [1,1], [1,0], [2,0]], width: 2, height: 3 },
  { id: 'big-T', blocks: [[0,0], [0,1], [0,2], [1,1], [2,1]], width: 3, height: 3 },
  { id: 'U-shape', blocks: [[0,0], [1,0], [1,1], [1,2], [0,2]], width: 3, height: 2 },
];

export function createEmptyGrid(size = 8): Grid {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

export function getRandomShapes(count = 3): Shape[] {
  const result: Shape[] = [];
  for (let i = 0; i < count; i++) {
    result.push(SHAPES[Math.floor(Math.random() * SHAPES.length)]);
  }
  return result;
}

export function canPlaceShape(grid: Grid, shape: Shape, row: number, col: number): boolean {
  for (const [dr, dc] of shape.blocks) {
    const r = row + dr;
    const c = col + dc;
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] !== null) {
      return false;
    }
  }
  return true;
}

export function checkValidMoves(grid: Grid, availableShapes: (Shape | null)[]): boolean {
  const activeShapes = availableShapes.filter((s): s is Shape => s !== null);
  if (activeShapes.length === 0) return true;

  for (const shape of activeShapes) {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[0].length; c++) {
        if (canPlaceShape(grid, shape, r, c)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function placeShape(grid: Grid, shape: Shape, row: number, col: number): Grid {
  const newGrid = grid.map(row => [...row]);
  for (const [dr, dc] of shape.blocks) {
    newGrid[row + dr][col + dc] = 1;
  }
  return newGrid;
}

export function findCompletedLines(grid: Grid): { rows: number[], cols: number[] } {
  const rows: number[] = [];
  const cols: number[] = [];

  for (let r = 0; r < grid.length; r++) {
    if (grid[r].every(cell => cell !== null)) {
      rows.push(r);
    }
  }

  for (let c = 0; c < grid[0].length; c++) {
    let complete = true;
    for (let r = 0; r < grid.length; r++) {
      if (grid[r][c] === null) {
        complete = false;
        break;
      }
    }
    if (complete) {
      cols.push(c);
    }
  }

  return { rows, cols };
}

export function clearLines(grid: Grid, rows: number[], cols: number[]): Grid {
  const newGrid = grid.map(row => [...row]);
  
  rows.forEach(r => {
    for (let c = 0; c < grid[0].length; c++) {
      newGrid[r][c] = null;
    }
  });

  cols.forEach(c => {
    for (let r = 0; r < grid.length; r++) {
      newGrid[r][c] = null;
    }
  });

  return newGrid;
}