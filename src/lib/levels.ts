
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
  hint?: string;
  isDaily?: boolean;
}

const EMPTY_GRID = () => Array.from({ length: 8 }, () => Array(8).fill(null));

/**
 * Generates a structured level based on its ID.
 * Difficulty scales with the ID, focusing on symmetrical and tactical patterns.
 */
export function getLevel(id: number): Level {
  const objectiveTypes: ('score' | 'lines' | 'clear_grid')[] = ['score', 'lines', 'clear_grid'];
  const type = objectiveTypes[(id - 1) % objectiveTypes.length];
  
  let target = 0;
  let startingGrid: (number | null)[][] | undefined = undefined;
  let hint = "";

  if (type === 'score') {
    target = 800 + (id * 300);
    hint = "Combo multipliers are key to hitting high scores!";
  } else if (type === 'lines') {
    target = 5 + Math.floor(id / 1.2);
    hint = "Prioritize completing lines over placing large blocks.";
  } else if (type === 'clear_grid') {
    target = 0;
    const grid = EMPTY_GRID();
    
    // Structured Tactical Patterns (Replacing random debris)
    if (id % 6 === 0) {
      // The Fortress (Hollow square frame)
      for(let i=1; i<7; i++) {
        grid[1][i] = 1; grid[6][i] = 1;
        grid[i][1] = 1; grid[i][6] = 1;
      }
      hint = "Break the perimeter to collapse the center.";
    } else if (id % 5 === 0) {
      // The Grand Cross (2x2 center lines)
      for(let i=0; i<8; i++) {
        grid[3][i] = 1; grid[4][i] = 1;
        grid[i][3] = 1; grid[i][4] = 1;
      }
      hint = "Target the intersection to clear the most blocks.";
    } else if (id % 4 === 0) {
      // Diamond Core
      const centers = [3, 4];
      centers.forEach(r => centers.forEach(c => grid[r][c] = 1));
      grid[2][3] = 1; grid[2][4] = 1;
      grid[5][3] = 1; grid[5][4] = 1;
      grid[3][2] = 1; grid[4][2] = 1;
      grid[3][5] = 1; grid[4][5] = 1;
      hint = "The core is dense. Deconstruct it from the outside in.";
    } else if (id % 3 === 0) {
      // Dual Pillars (The "Level 9" style logic)
      for(let i=0; i<8; i++) {
        grid[i][1] = 1; grid[i][2] = 1;
        grid[i][5] = 1; grid[i][6] = 1;
      }
      hint = "Symmetrical pillars require horizontal precision.";
    } else if (id % 2 === 0) {
      // Horizontal Striations
      for(let i=0; i<8; i++) {
        grid[1][i] = 1;
        grid[3][i] = 1;
        grid[5][i] = 1;
      }
      hint = "The horizontal layers are thin but wide.";
    } else {
      // Checkerboard Corners
      const pos = [0, 1, 6, 7];
      pos.forEach(r => pos.forEach(c => grid[r][c] = 1));
      hint = "The corners are occupied. Work toward the edges.";
    }
    startingGrid = grid;
  }

  const titles = [
    "Origin", "Horizon", "Nebula", "Vortex", "Core", 
    "Zenith", "Pulse", "Nova", "Abyss", "Titan",
    "Prism", "Echo", "Flux", "Oasis", "Cyber"
  ];
  
  const titleBase = titles[(id - 1) % titles.length];
  const title = `${titleBase} ${Math.floor((id - 1) / titles.length) + 1}`;

  return {
    id,
    title: title.toUpperCase(),
    description: `Protocol: ${type.toUpperCase()}`,
    objective: { type, target },
    startingGrid,
    hint
  };
}

export const INITIAL_LEVEL_COUNT = 100;
