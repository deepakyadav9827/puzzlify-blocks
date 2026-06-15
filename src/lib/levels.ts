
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

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "Warm Up",
    description: "Reach 500 points to master the basics.",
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
    startingGrid: [
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
    ]
  },
  {
    id: 4,
    title: "High Octane",
    description: "Score 1500 points with complex shapes.",
    objective: { type: 'score', target: 1500 }
  },
  {
    id: 5,
    title: "The Core",
    description: "Clear the central block cluster.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: [
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, 1, 1, 1, 1, null, null],
      [null, null, 1, 1, 1, 1, null, null],
      [null, null, 1, 1, 1, 1, null, null],
      [null, null, 1, 1, 1, 1, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
    ]
  },
  {
    id: 6,
    title: "Double Trouble",
    description: "Clear 10 lines in one go.",
    objective: { type: 'lines', target: 10 }
  },
  {
    id: 7,
    title: "The Pillars",
    description: "Destroy the vertical columns.",
    objective: { type: 'clear_grid', target: 0 },
    startingGrid: [
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
      [null, 1, null, null, null, null, 1, null],
    ]
  },
  {
    id: 8,
    title: "Master Puzzle",
    description: "Reach 3000 points. Shuffles are active.",
    objective: { type: 'score', target: 3000 }
  }
];
