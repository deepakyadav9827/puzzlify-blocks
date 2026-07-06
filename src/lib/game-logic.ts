export type Grid = (number | null)[][];

export interface Shape {
  id: string;
  blocks: number[][]; // [row, col] relative to origin
  width: number;
  height: number;
  color?: string;
}

export const SHAPES: Shape[] = [
  // 1. [1]
  { id: 'shape-1', blocks: [[0, 0]], width: 1, height: 1, color: 'primary' },
  // 2. [1,1]
  { id: 'shape-2', blocks: [[0, 0], [0, 1]], width: 2, height: 1, color: 'secondary' },
  // 3. [[1], [1]]
  { id: 'shape-3', blocks: [[0, 0], [1, 0]], width: 1, height: 2, color: 'secondary' },
  // 4. [1,1,1]
  { id: 'shape-4', blocks: [[0, 0], [0, 1], [0, 2]], width: 3, height: 1, color: 'accent' },
  // 5. [[1], [1], [1]]
  { id: 'shape-5', blocks: [[0, 0], [1, 0], [2, 0]], width: 1, height: 3, color: 'accent' },
  // 6. [1,1,1,1]
  { id: 'shape-6', blocks: [[0, 0], [0, 1], [0, 2], [0, 3]], width: 4, height: 1, color: 'primary' },
  // 7. [[1], [1], [1], [1]]
  { id: 'shape-7', blocks: [[0, 0], [1, 0], [2, 0], [3, 0]], width: 1, height: 4, color: 'primary' },
  // 8. [1,1,1,1,1]
  { id: 'shape-8', blocks: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], width: 5, height: 1, color: 'secondary' },
  // 9. [[1], [1], [1], [1], [1]]
  { id: 'shape-9', blocks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], width: 1, height: 5, color: 'secondary' },
  // 10. [[1,1,1], [1,1,1]]
  { id: 'shape-10', blocks: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], width: 3, height: 2, color: 'accent' },
  // 11. [[1,1,1], [0,0,1]]
  { id: 'shape-11', blocks: [[0, 0], [0, 1], [0, 2], [1, 2]], width: 3, height: 2, color: 'primary' },
  // 12. [[1,1], [1,1]]
  { id: 'shape-12', blocks: [[0, 0], [0, 1], [1, 0], [1, 1]], width: 2, height: 2, color: 'secondary' },
  // 13. [[1,0], [1,1]]
  { id: 'shape-13', blocks: [[0, 0], [1, 0], [1, 1]], width: 2, height: 2, color: 'accent' },
  // 14. [[0,1], [1,1]]
  { id: 'shape-14', blocks: [[0, 1], [1, 0], [1, 1]], width: 2, height: 2, color: 'primary' },
  // 15. [[1,1], [1,0]]
  { id: 'shape-15', blocks: [[0, 0], [0, 1], [1, 0]], width: 2, height: 2, color: 'secondary' },
  // 16. [[1,1], [0,1]]
  { id: 'shape-16', blocks: [[0, 0], [0, 1], [1, 1]], width: 2, height: 2, color: 'accent' },
  // 17. [[1,1,1], [1,1,1]]
  { id: 'shape-17', blocks: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], width: 3, height: 2, color: 'primary' },
  // 18. [[1,1,1], [1,0,0]]
  { id: 'shape-18', blocks: [[0, 0], [0, 1], [0, 2], [1, 0]], width: 3, height: 2, color: 'secondary' },
  // 19. [[1,0], [1,0], [1,1]]
  { id: 'shape-19', blocks: [[0, 0], [1, 0], [2, 0], [2, 1]], width: 2, height: 3, color: 'accent' },
  // 20. [[0,1], [0,1], [1,1]]
  { id: 'shape-20', blocks: [[0, 1], [1, 1], [2, 0], [2, 1]], width: 2, height: 3, color: 'primary' },
  // 21. [[1,1], [1,1], [1,1]]
  { id: 'shape-21', blocks: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], width: 2, height: 3, color: 'secondary' },
  // 22. [[1,1], [0,1], [0,1]]
  { id: 'shape-22', blocks: [[0, 0], [0, 1], [1, 1], [2, 1]], width: 2, height: 3, color: 'accent' },
  // 23. [[1,1], [1,0], [1,0]]
  { id: 'shape-23', blocks: [[0, 0], [0, 1], [1, 0], [2, 0]], width: 2, height: 3, color: 'primary' },
  // 24. [[1,1,1], [1,0,0], [1,0,0]]
  { id: 'shape-24', blocks: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], width: 3, height: 3, color: 'secondary' },
  // 25. [[1,1,1], [0,0,1], [0,0,1]]
  { id: 'shape-25', blocks: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], width: 3, height: 3, color: 'accent' },
  // 26. [[1,0,0], [1,0,0], [1,1,1]]
  { id: 'shape-26', blocks: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], width: 3, height: 3, color: 'primary' },
  // 27. [[0,0,1], [0,0,1], [1,1,1]]
  { id: 'shape-27', blocks: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]], width: 3, height: 3, color: 'secondary' },
  // 28. [[1,1,1], [0,1,0]]
  { id: 'shape-28', blocks: [[0, 0], [0, 1], [0, 2], [1, 1]], width: 3, height: 2, color: 'accent' },
  // 29. [[0,1,0], [1,1,1]]
  { id: 'shape-29', blocks: [[0, 1], [1, 0], [1, 1], [1, 2]], width: 3, height: 2, color: 'primary' },
  // 30. [[1,0,0], [1,1,1], [1,0,0]]
  { id: 'shape-30', blocks: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 0]], width: 3, height: 3, color: 'secondary' },
  // 31. [[0,1], [1,1], [0,1]]
  { id: 'shape-31', blocks: [[0, 1], [1, 0], [1, 1], [2, 1]], width: 2, height: 3, color: 'accent' },
  // 32. [[1,0], [1,1], [0,1]]
  { id: 'shape-32', blocks: [[0, 0], [1, 0], [1, 1], [2, 1]], width: 2, height: 3, color: 'primary' },
  // 33. [[0,1], [1,1], [1,0]]
  { id: 'shape-33', blocks: [[0, 1], [1, 0], [1, 1], [2, 0]], width: 2, height: 3, color: 'secondary' },
  // 34. [[1,1,0], [0,1,1]]
  { id: 'shape-34', blocks: [[0, 0], [0, 1], [1, 1], [1, 2]], width: 3, height: 2, color: 'accent' },
  // 35. [[0,1,1], [1,1,0]]
  { id: 'shape-35', blocks: [[0, 1], [0, 2], [1, 0], [1, 1]], width: 3, height: 2, color: 'primary' },
  // 36. [[0,1,0], [1,1,1], [0,1,0]]
  { id: 'shape-36', blocks: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], width: 3, height: 3, color: 'secondary' },
  // 37. [[1,0,1], [1,1,1]]
  { id: 'shape-37', blocks: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]], width: 3, height: 2, color: 'accent' },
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