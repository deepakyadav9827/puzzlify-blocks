'use server';
/**
 * @fileOverview A Genkit flow for generating a unique daily challenge level for the GridGlow game.
 *
 * - generateDailyChallengeLevel - A function that triggers the level generation process.
 * - GenerateDailyChallengeLevelInput - The input type for the generateDailyChallengeLevel function.
 * - GenerateDailyChallengeLevelOutput - The return type for the generateDailyChallengeLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDailyChallengeLevelInputSchema = z.object({
  playerPerformance: z.object({
    averageScore: z.number().describe("The player's average score across all games."),
    difficultyPreference: z.enum(['easy', 'medium', 'hard']).describe("The player's preferred difficulty level.")
  }).describe("Data representing the player's past performance.")
});
export type GenerateDailyChallengeLevelInput = z.infer<typeof GenerateDailyChallengeLevelInputSchema>;

const GenerateDailyChallengeLevelOutputSchema = z.object({
  grid: z.array(z.array(z.number().min(0).max(1))).length(8).describe("An 8x8 grid representing the starting block formation. 0 for empty, 1 for a block. The density and arrangement should reflect player performance."),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe("The determined difficulty of the generated level based on player performance."),
  challengeMessage: z.string().describe("A short, encouraging message challenging the player for the daily level, reflecting their performance and difficulty.")
});
export type GenerateDailyChallengeLevelOutput = z.infer<typeof GenerateDailyChallengeLevelOutputSchema>;

/**
 * A fallback level used when the AI service is unavailable (e.g., missing API key).
 */
const FALLBACK_LEVEL: GenerateDailyChallengeLevelOutput = {
  grid: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 0, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  difficulty: 'medium',
  challengeMessage: "AI Architect is offline, but the 'Digital Smile' protocol is ready for you!"
};

export async function generateDailyChallengeLevel(input: GenerateDailyChallengeLevelInput): Promise<GenerateDailyChallengeLevelOutput> {
  try {
    return await generateDailyChallengeLevelFlow(input);
  } catch (error: any) {
    console.warn("AI Generation failed (likely missing API key). Using fallback challenge.", error.message);
    // Return a valid fallback instead of crashing the user experience
    return {
      ...FALLBACK_LEVEL,
      difficulty: input.playerPerformance.difficultyPreference
    };
  }
}

const generateDailyChallengeLevelPrompt = ai.definePrompt({
  name: 'generateDailyChallengeLevelPrompt',
  input: {schema: GenerateDailyChallengeLevelInputSchema},
  output: {schema: GenerateDailyChallengeLevelOutputSchema},
  prompt: `You are the Generative Level Architect for the GridGlow puzzle game.
The game involves placing geometric blocks on an 8x8 grid to clear full rows and columns.

Your task is to generate a unique starting block formation for a daily challenge level, adapted to the player's past performance.

Player Performance Data:
- Average Score: {{{playerPerformance.averageScore}}}
- Difficulty Preference: {{{playerPerformance.difficultyPreference}}}

Based on this data, create an 8x8 grid where:
- '0' represents an empty cell.
- '1' represents a pre-placed block cell.

The formation should be:
1. Unique and interesting.
2. Appropriately challenging:
   - If the player's average score is high and preference is 'hard', create a denser or more strategically complex initial setup.
   - If the player's average score is low and preference is 'easy', create a sparser or simpler initial setup.
   - Adjust density and complexity for 'medium' or mixed performance/preference.
3. Include a 'difficulty' classification (easy, medium, hard) for the generated level, consistent with the grid's complexity.
4. Provide a 'challengeMessage' to the player that acknowledges their performance and encourages them for the daily level.

Ensure the generated grid is a valid 8x8 array of arrays, with each inner array containing exactly 8 numbers (0 or 1).`
});

const generateDailyChallengeLevelFlow = ai.defineFlow(
  {
    name: 'generateDailyChallengeLevelFlow',
    inputSchema: GenerateDailyChallengeLevelInputSchema,
    outputSchema: GenerateDailyChallengeLevelOutputSchema
  },
  async (input) => {
    const {output} = await generateDailyChallengeLevelPrompt(input);
    if (!output) {
      throw new Error('Failed to generate daily challenge level output.');
    }
    return output;
  }
);
