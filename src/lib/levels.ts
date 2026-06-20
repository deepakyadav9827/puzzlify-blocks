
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
 * Removing random debris to provide a "Level 9" style structured puzzle experience.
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
    
    // Structured Tactical Patterns (Replacing random debris with clean geometric logic)
    const patternType = id % 5;

    if (patternType === 0) {
      // The Pillars (Clean vertical structures)
      for(let r = 0; r < 8; r++) {
        grid[r][1] = 1;
        grid[r][2] = 1;
        grid[r][5] = 1;
        grid[r][6] = 1;
      }
      hint = "Symmetrical pillars require horizontal precision.";
    } else if (patternType === 1) {
      // The Fortress (Clean square frame)
      for(let i = 1; i < 7; i++) {
        grid[1][i] = 1;
        grid[6][i] = 1;
        grid[i][1] = 1;
        grid[i][6] = 1;
      }
      hint = "Break the perimeter to collapse the frame.";
    } else if (patternType === 2) {
      // The Grand Cross (2x2 center intersection)
      for(let i = 0; i < 8; i++) {
        grid[3][i] = 1;
        grid[4][i] = 1;
        grid[i][3] = 1;
        grid[i][4] = 1;
      }
      hint = "Target the center intersection to clear the most blocks.";
    } else if (patternType === 3) {
      // Striations (Clean horizontal layers)
      for(let c = 0; c < 8; c++) {
        grid[1][c] = 1;
        grid[3][c] = 1;
        grid[5][c] = 1;
      }
      hint = "Horizontal striations demand vertical planning.";
    } else {
      // Diamond Core (Symmetrical center mass)
      const center = [3, 4];
      center.forEach(r => center.forEach(c => grid[r][c] = 1));
      grid[2][3] = 1; grid[2][4] = 1;
      grid[5][3] = 1; grid[5][4] = 1;
      grid[3][2] = 1; grid[4][2] = 1;
      grid[3][5] = 1; grid[4][5] = 1;
      hint = "Focus on the dense diamond core.";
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
