export type Grid = (number | null)[][];

export interface Shape {
  id: string;
  blocks: number[][]; // [row, col] relative to origin
  width: number;
  height: number;
  color?: string;
}

export const SHAPES: Shape[] = [
  // 1. [(1)]
  {
    id: "shape-1",
    blocks: [[0, 0]],
    width: 1,
    height: 1,
    color: "primary",
  },

  // 2. [(1,1)]
  {
    id: "shape-2",
    blocks: [
      [0, 0],
      [0, 1],
    ],
    width: 2,
    height: 1,
    color: "secondary",
  },

  // 3. [(1) (1)]
  {
    id: "shape-3",
    blocks: [
      [0, 0],
      [1, 0],
    ],
    width: 1,
    height: 2,
    color: "accent",
  },

  // 4. [(1,1,1)]
  {
    id: "shape-4",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    width: 3,
    height: 1,
    color: "primary",
  },

  // 5. [(1) (1) (1)]
  {
    id: "shape-5",
    blocks: [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    width: 1,
    height: 3,
    color: "secondary",
  },

  // 6. [(1,1,1,1)]
  {
    id: "shape-6",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
    ],
    width: 4,
    height: 1,
    color: "accent",
  },

  // 7. [(1) (1) (1) (1)]
  {
    id: "shape-7",
    blocks: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ],
    width: 1,
    height: 4,
    color: "primary",
  },

  // 8. [(1,1,1,1,1)]
  {
    id: "shape-8",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ],
    width: 5,
    height: 1,
    color: "secondary",
  },

  // 9. [(1) (1) (1) (1) (1)]
  {
    id: "shape-9",
    blocks: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
    ],
    width: 1,
    height: 5,
    color: "accent",
  },

  // 10. [(1,1,1) (1,1,1)]
  {
    id: "shape-10",
    blocks: [
      [0, 0], [0, 1], [0, 2],
      [1, 0], [1, 1], [1, 2],
    ],
    width: 3,
    height: 2,
    color: "primary",
  },

  // 11. [(1,1,1) (0,0,1)]
  {
    id: "shape-11",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "secondary",
  },

  // 12. [(1,1) (1,1)]
  {
    id: "shape-12",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    width: 2,
    height: 2,
    color: "accent",
  },

  // 13. [(1,0) (1,1)]
  {
    id: "shape-13",
    blocks: [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    width: 2,
    height: 2,
    color: "primary",
  },

  // 14. [(0,1) (1,1)]
  {
    id: "shape-14",
    blocks: [
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    width: 2,
    height: 2,
    color: "secondary",
  },

  // 15. [(1,1) (1,0)]
  {
    id: "shape-15",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 0],
    ],
    width: 2,
    height: 2,
    color: "accent",
  },

  // 16. [(1,1) (0,1)]
  {
    id: "shape-16",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    width: 2,
    height: 2,
    color: "primary",
  },

  // 17. [(1,1,1) (1,0,0)]
  {
    id: "shape-17",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
    ],
    width: 3,
    height: 2,
    color: "secondary",
  },

    // 18. [(1,0) (1,0) (1,1)]
  {
    id: "shape-18",
    blocks: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ],
    width: 2,
    height: 3,
    color: "accent",
  },

  // 19. [(0,1) (0,1) (1,1)]
  {
    id: "shape-19",
    blocks: [
      [0, 1],
      [1, 1],
      [2, 0],
      [2, 1],
    ],
    width: 2,
    height: 3,
    color: "primary",
  },

  // 20. [(1,1) (1,1) (1,1)]
  {
    id: "shape-20",
    blocks: [
      [0, 0], [0, 1],
      [1, 0], [1, 1],
      [2, 0], [2, 1],
    ],
    width: 2,
    height: 3,
    color: "secondary",
  },

  // 21. [(1,1) (0,1) (0,1)]
  {
    id: "shape-21",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    width: 2,
    height: 3,
    color: "accent",
  },

  // 22. [(1,1) (1,0) (1,0)]
  {
    id: "shape-22",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 0],
      [2, 0],
    ],
    width: 2,
    height: 3,
    color: "primary",
  },

  // 23. [(1,1,1) (1,0,0) (1,0,0)]
  {
    id: "shape-23",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [2, 0],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 24. [(1,1,1) (0,0,1) (0,0,1)]
  {
    id: "shape-24",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    width: 3,
    height: 3,
    color: "accent",
  },

  // 25. [(1,0,0) (1,0,0) (1,1,1)]
  {
    id: "shape-25",
    blocks: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    width: 3,
    height: 3,
    color: "primary",
  },

  // 26. [(0,0,1) (0,0,1) (1,1,1)]
  {
    id: "shape-26",
    blocks: [
      [0, 2],
      [1, 2],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 27. [(1,1,1) (0,1,0)]
  {
    id: "shape-27",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
    ],
    width: 3,
    height: 2,
    color: "accent",
  },

  // 28. [(0,1,0) (1,1,1)]
  {
    id: "shape-28",
    blocks: [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "primary",
  },

  // 29. [(1,0,0) (1,1,1) (1,0,0)]
  {
    id: "shape-29",
    blocks: [
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 30. [(0,1) (1,1) (0,1)]
  {
    id: "shape-30",
    blocks: [
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
    width: 2,
    height: 3,
    color: "accent",
  },

  // 31. [(1,0) (1,1) (0,1)]
  {
    id: "shape-31",
    blocks: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
    width: 2,
    height: 3,
    color: "primary",
  },

  // 32. [(0,1) (1,1) (1,0)]
  {
    id: "shape-32",
    blocks: [
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    width: 2,
    height: 3,
    color: "secondary",
  },

    // 33. [(1,1,0) (0,1,1)]
  {
    id: "shape-33",
    blocks: [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "accent",
  },

  // 34. [(0,1,1) (1,1,0)]
  {
    id: "shape-34",
    blocks: [
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
    ],
    width: 3,
    height: 2,
    color: "primary",
  },

  // 35. [(0,1,0) (1,1,1) (0,1,0)]
  {
    id: "shape-35",
    blocks: [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 1],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 36. [(1,0) (0,1)]
  {
    id: "shape-36",
    blocks: [
      [0, 0],
      [1, 1],
    ],
    width: 2,
    height: 2,
    color: "accent",
  },

  // 37. [(0,1) (1,0)]
  {
    id: "shape-37",
    blocks: [
      [0, 1],
      [1, 0],
    ],
    width: 2,
    height: 2,
    color: "primary",
  },

  // 38. [(1,0,0) (0,1,0) (0,0,1)]
  {
    id: "shape-38",
    blocks: [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 39. [(0,0,1) (0,1,0) (1,0,0)]
  {
    id: "shape-39",
    blocks: [
      [0, 2],
      [1, 1],
      [2, 0],
    ],
    width: 3,
    height: 3,
    color: "accent",
  },

  // 40. [(1,0,1) (1,1,1)]
  {
    id: "shape-40",
    blocks: [
      [0, 0],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "primary",
  },

  // 41. [(1,1,1) (1,1,1) (1,1,1)]
  {
    id: "shape-41",
    blocks: [
      [0, 0], [0, 1], [0, 2],
      [1, 0], [1, 1], [1, 2],
      [2, 0], [2, 1], [2, 2],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 42. [(1,0) (1,1) (1,0)]
  {
    id: "shape-42",
    blocks: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    width: 2,
    height: 3,
    color: "accent",
  },

  // 43. [(0,1,0) (0,1,0) (1,1,1)]
  {
    id: "shape-43",
    blocks: [
      [0, 1],
      [1, 1],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    width: 3,
    height: 3,
    color: "primary",
  },

  // 44. [(0,0,1) (1,1,1) (0,0,1)]
  {
    id: "shape-44",
    blocks: [
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 2],
    ],
    width: 3,
    height: 3,
    color: "secondary",
  },

  // 45. [(1,1,1) (0,1,0) (0,1,0)]
  {
    id: "shape-45",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
      [2, 1],
    ],
    width: 3,
    height: 3,
    color: "accent",
  },

  // 46. [(1,0,0) (1,1,1)]
  {
    id: "shape-46",
    blocks: [
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "primary",
  },

  // 47. [(0,0,1) (1,1,1)]
  {
    id: "shape-47",
    blocks: [
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "secondary",
  },

  // 48. [(1,1,1) (1,0,1)]
  {
    id: "shape-48",
    blocks: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 2],
    ],
    width: 3,
    height: 2,
    color: "accent",
  },
];

export function createEmptyGrid(size = 8): Grid {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

export function getRandomShapes(
  grid: Grid,
  count = 3
): Shape[]
 {
  const result: Shape[] = [];
  const usedIndexes = new Set<number>();

  const filled = getFilledPercentage(grid);

  // Array indexes (0-based)
  const basic = Array.from({ length: 16 }, (_, i) => i);          // shape 1-16
  const medium = Array.from({ length: 19 }, (_, i) => i + 16);    // shape 17-35

  const rare = [
    39, // shape-40
    41, // shape-42
    42, // shape-43
    43, // shape-44
    44, // shape-45
    45, // shape-46
    46, // shape-47
    47, // shape-48
  ];

  const ultraRare = [
    35, // shape-36
    36, // shape-37
    37, // shape-38
    38, // shape-39
    40, // shape-41
  ];

  while (result.length < count) {
    const roll = Math.random();
    let pool: number[];

    if (filled >= 85) {

    // 90% Basic
    // 10% Medium

    if (roll < 0.90)
        pool = basic;
    else
        pool = medium;

}

else if (filled >= 70) {

    // 75% Basic
    // 20% Medium
    // 5% Rare

    if (roll < 0.75)
        pool = basic;
    else if (roll < 0.95)
        pool = medium;
    else
        pool = rare;

}

else {

    // Normal Gameplay

    if (roll < 0.50)
        pool = basic;
    else if (roll < 0.80)
        pool = medium;
    else if (roll < 0.95)
        pool = rare;
    else
        pool = ultraRare;

}

    const index = pool[Math.floor(Math.random() * pool.length)];

    if (!usedIndexes.has(index)) {
      usedIndexes.add(index);
      result.push(SHAPES[index]);
    }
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

export function getFilledPercentage(grid: Grid): number {
  let filled = 0;

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== null) {
        filled++;
      }
    }
  }

  return (filled / 64) * 100;
}