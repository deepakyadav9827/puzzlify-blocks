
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
    target = 500 + (id * 150);
    hint = "Clear lines quickly to boost your score!";
  } else if (type === 'lines') {
    target = 3 + Math.floor(id / 2);
    hint = "Focus on completing full rows or columns.";
  } else if (type === 'clear_grid') {
    target = 0;
    const grid = EMPTY_GRID();
    
    if (id % 5 === 0) {
      // Cross pattern
      for(let i=0; i<8; i++) {
        grid[3][i] = 1; grid[4][i] = 1;
        grid[i][3] = 1; grid[i][4] = 1;
      }
      hint = "Break the center cross to clear the grid!";
    } else if (id % 3 === 0) {
      // Pillars
      for(let i=0; i<8; i++) {
        grid[i][1] = 1; grid[i][6] = 1;
      }
      hint = "Complete horizontal rows to destroy the pillars.";
    } else if (id % 2 === 0) {
      // Central cluster
      const size = Math.min(6, 2 + Math.floor(id / 10));
      const start = Math.floor((8 - size) / 2);
      for(let r = start; r < start + size; r++) {
        for(let c = start; c < start + size; c++) {
          grid[r][c] = 1;
        }
      }
      hint = "Chisel away at the central block from the edges.";
    } else {
      // Scattered
      for(let i=0; i < (10 + id); i++) {
        const r = (i * 7) % 8;
        const c = (i * 13) % 8;
        grid[r][c] = 1;
      }
      hint = "Clear the scattered debris one line at a time.";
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
    description: `Complete the ${type.replace('_', ' ')} protocol.`,
    objective: { type, target },
    startingGrid,
    hint
  };
}

export const INITIAL_LEVEL_COUNT = 50;
export const LEVELS: Level[] = Array.from({ length: INITIAL_LEVEL_COUNT }, (_, i) => getLevel(i + 1));
