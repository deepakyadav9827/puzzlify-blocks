
export type LevelObjective = {
  type: 'score' | 'lines' | 'clear_grid';
  target: number;
}

export type Level = {
  id: number;
  title: string;
  description: string;
  objective: LevelObjective;
  startingGrid?: (number | null)[][];
}

const EMPTY_GRID = Array.from({ length: 8 }, () => Array(8).fill(null));

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "The Beginning",
    description: "Score 500 points to master the fundamentals.",
    objective: { type: 'score', target: 500 }
  },
  {
    id: 2,
    title: "Line Breaker",
    description: "Clear 5 lines to proceed.",
    objective: { type: 'lines', target: 5 }
  },
  {
    id: 3,
    title: "The Wall",
    description: "Clear the pre-filled middle wall.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: EMPTY_GRID.map((row, r) => r === 3 ? row.map(() => 1) : [...row])
  },
  {
    id: 4,
    title: "High Octane",
    description: "Reach 1200 points quickly.",
    objective: { type: 'score', target: 1200 }
  },
  {
    id: 5,
    title: "The Core",
    description: "Destroy the 4x4 central block cluster.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: EMPTY_GRID.map((row, r) => 
      row.map((cell, c) => (r >= 2 && r <= 5 && c >= 2 && c <= 5) ? 1 : null)
    )
  },
  {
    id: 6,
    title: "Efficiency",
    description: "Clear 12 lines using complex shapes.",
    objective: { type: 'lines', target: 12 }
  },
  {
    id: 7,
    title: "The Pillars",
    description: "Destroy the vertical column structures.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: EMPTY_GRID.map((row, r) => 
      row.map((cell, c) => (c === 1 || c === 6) ? 1 : null)
    )
  },
  {
    id: 8,
    title: "Crossroads",
    description: "Clear the plus-shaped formation.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: EMPTY_GRID.map((row, r) => 
      row.map((cell, c) => (r === 3 || r === 4 || c === 3 || c === 4) ? 1 : null)
    )
  },
  {
    id: 9,
    title: "Master Puzzle",
    description: "Reach 3000 points. Dynamic shuffles are active.",
    objective: { type: 'score', target: 3000 }
  },
  {
    id: 10,
    title: "The Maze",
    description: "Clear a complex scattered formation.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: EMPTY_GRID.map((row, r) => 
      row.map((cell, c) => (r + c) % 3 === 0 ? 1 : null)
    )
  }
];
