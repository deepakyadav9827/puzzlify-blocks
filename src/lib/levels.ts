
export type LevelObjective = {
  type: 'score' | 'lines';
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
 * Difficulty scales with the ID, focusing on score and line clearing targets.
 */
export function getLevel(id: number): Level {
  const objectiveTypes: ('score' | 'lines')[] = ['score', 'lines'];
  const type = objectiveTypes[(id - 1) % objectiveTypes.length];
  
  let target = 0;
  let hint = "";

  if (type === 'score') {
    target = 800 + (id * 300);
    hint = "Combo multipliers are key to hitting high scores!";
  } else {
    // type === 'lines'
    target = 5 + Math.floor(id / 1.2);
    hint = "Prioritize completing lines over placing large blocks.";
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
    hint
  };
}

export const INITIAL_LEVEL_COUNT = 100;
