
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
 * Generates a deterministic level based on its ID.
 * Difficulty scales linearly with the ID.
 */
export function getLevel(id: number): Level {
  const objectiveTypes: ('score' | 'lines' | 'clear_grid')[] = ['score', 'lines', 'clear_grid'];
  const type = objectiveTypes[(id - 1) % objectiveTypes.length];
  
  let target = 0;
  let startingGrid: (number | null)[][] | undefined = undefined;
  let hint = "";

  // Scaling logic
  if (type === 'score') {
    target = 800 + (id * 250);
    hint = "Clear multiple lines at once to reach the target faster!";
  } else if (type === 'lines') {
    target = 5 + Math.floor(id / 1.5);
    hint = "Focus on horizontal and vertical completion.";
  } else if (type === 'clear_grid') {
    target = 0;
    const grid = EMPTY_GRID();
    
    // Harder patterns for Clear Grid
    if (id % 5 === 0) {
      // Thick Cross pattern (2x2 center lines)
      for(let i=0; i<8; i++) {
        grid[3][i] = 1; grid[4][i] = 1;
        grid[i][3] = 1; grid[i][4] = 1;
      }
      hint = "Chisel away at the massive cross from the corners.";
    } else if (id % 3 === 0) {
      // Thick Pillars (Columns 1,2 and 5,6)
      for(let i=0; i<8; i++) {
        grid[i][1] = 1; grid[i][2] = 1;
        grid[i][5] = 1; grid[i][6] = 1;
      }
      hint = "The pillars are thick! You'll need multiple rows to destroy them.";
    } else if (id % 2 === 0) {
      // Large Central Block
      const size = Math.min(6, 4 + Math.floor(id / 15));
      const start = Math.floor((8 - size) / 2);
      for(let r = start; r < start + size; r++) {
        for(let c = start; c < start + size; c++) {
          grid[r][c] = 1;
        }
      }
      hint = "This block is massive. Break it down row by row.";
    } else {
      // Dense Debris
      const density = Math.min(25, 10 + Math.floor(id / 2));
      for(let i=0; i < density; i++) {
        const r = (i * 7 + id) % 8;
        const c = (i * 13 + id * 2) % 8;
        grid[r][c] = 1;
      }
      hint = "The grid is cluttered with debris. Clear it one line at a time.";
    }
    startingGrid = grid;
  }

  const titles = [
    "Origin", "Horizon", "Nebula", "Vortex", "Core", 
    "Zenith", "Pulse", "Nova", "Abyss", "Titan",
    "Prism", "Echo", "Flux", "Oasis", "Cyber"
  ];
  
  const title = titles[(id - 1) % titles.length] + " " + (Math.floor((id - 1) / titles.length) + 1);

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
