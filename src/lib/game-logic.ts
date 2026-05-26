export type Grid = (number | null)[][];

export interface Shape {
  id: string;
  blocks: number[][]; // [row, col] relative to origin
  width: number;
  height: number;
}

export const SHAPES: Shape[] = [
  { id: '1x1', blocks: [[0, 0]], width: 1, height: 1 },
  { id: '1x2', blocks: [[0, 0], [1, 0]], width: 1, height: 2 },
  { id: '2x1', blocks: [[0, 0], [0, 1]], width: 2, height: 1 },
  { id: '1x3', blocks: [[0, 0], [1, 0], [2, 0]], width: 1, height: 3 },
  { id: '3x1', blocks: [[0, 0], [0, 1], [0, 2]], width: 3, height: 1 },
  { id: '2x2', blocks: [[0, 0], [0, 1], [1, 0], [1, 1]], width: 2, height: 2 },
  { id: 'L-small', blocks: [[0, 0], [1, 0], [1, 1]], width: 2, height: 2 },
  { id: 'L-small-inv', blocks: [[0, 1], [1, 1], [1, 0]], width: 2, height: 2 },
  { id: 'L-large', blocks: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], width: 3, height: 3 },
  { id: 'L-large-inv', blocks: [[0, 2], [1, 2], [2, 2], [2, 1], [2, 0]], width: 3, height: 3 },
  { id: '3x3', blocks: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]], width: 3, height: 3 },
  { id: 'Z', blocks: [[0,0],[0,1],[1,1],[1,2]], width: 3, height: 2 },
  { id: 'S', blocks: [[0,1],[0,2],[1,0],[1,1]], width: 3, height: 2 },
  { id: 'T', blocks: [[0,1],[1,0],[1,1],[1,2]], width: 3, height: 2 },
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

  // Check rows
  for (let r = 0; r < grid.length; r++) {
    if (grid[r].every(cell => cell !== null)) {
      rows.push(r);
    }
  }

  // Check columns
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
