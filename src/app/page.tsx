"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Grid, 
  Shape, 
  createEmptyGrid, 
  getRandomShapes, 
  canPlaceShape, 
  placeShape, 
  findCompletedLines, 
  clearLines, 
  checkValidMoves 
} from '@/lib/game-logic';
import { BlockPiece } from '@/components/game/BlockPiece';
import { generateDailyChallengeLevel } from '@/ai/flows/generate-daily-challenge-level';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Trophy, 
  RefreshCw, 
  Zap, 
  Star, 
  Loader2, 
  Sparkles, 
  BrainCircuit,
  Target,
  BarChart3,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GridGlowGame() {
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [availableShapes, setAvailableShapes] = useState<(Shape | null)[]>([null, null, null]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [dailyChallenge, setDailyChallenge] = useState<{ message: string, difficulty: string } | null>(null);
  
  const [draggedShapeIndex, setDraggedShapeIndex] = useState<number | null>(null);
  const [hoverCell, setHoverCell] = useState<{ r: number, c: number } | null>(null);
  const [clearingLines, setClearingLines] = useState<{ rows: number[], cols: number[] }>({ rows: [], cols: [] });
  const [hasHydrated, setHasHydrated] = useState(false);

  const statsRef = useRef({
    totalScore: 0,
    gamesPlayed: 0
  });

  // Handle Hydration and Initial State
  useEffect(() => {
    setHasHydrated(true);
    const saved = localStorage.getItem('gridglow-highscore');
    if (saved) setHighScore(parseInt(saved));
    
    const savedStats = localStorage.getItem('gridglow-stats');
    if (savedStats) statsRef.current = JSON.parse(savedStats);

    setAvailableShapes(getRandomShapes());
  }, []);

  // Sync High Score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('gridglow-highscore', score.toString());
    }
  }, [score, highScore]);

  // XP & Level Logic
  const addXp = useCallback((amount: number) => {
    setXp(prevXp => {
      const nextXp = prevXp + amount;
      const threshold = level * 1000;
      if (nextXp >= threshold) {
        setLevel(l => l + 1);
        return nextXp - threshold;
      }
      return nextXp;
    });
  }, [level]);

  const refreshPiecesIfNeeded = useCallback((newShapes: (Shape | null)[], currentGrid: Grid) => {
    if (newShapes.every(s => s === null)) {
      const fresh = getRandomShapes();
      setAvailableShapes(fresh);
      if (!checkValidMoves(currentGrid, fresh)) {
        setIsGameOver(true);
      }
    } else {
      setAvailableShapes(newShapes);
      if (!checkValidMoves(currentGrid, newShapes)) {
        setIsGameOver(true);
      }
    }
  }, []);

  const handleDrop = (r: number, c: number) => {
    if (draggedShapeIndex === null) return;
    const shape = availableShapes[draggedShapeIndex];
    if (!shape) return;

    if (canPlaceShape(grid, shape, r, c)) {
      let nextGrid = placeShape(grid, shape, r, c);
      const points = shape.blocks.length * 10;
      
      const { rows, cols } = findCompletedLines(nextGrid);
      
      if (rows.length > 0 || cols.length > 0) {
        setClearingLines({ rows, cols });
        
        setTimeout(() => {
          const clearedGrid = clearLines(nextGrid, rows, cols);
          setGrid(clearedGrid);
          setClearingLines({ rows: [], cols: [] });
          
          const multiplier = rows.length + cols.length;
          const comboBonus = combo * 50;
          const linePoints = (multiplier * multiplier * 100) + comboBonus;
          
          setScore(prev => prev + points + linePoints);
          addXp(points + linePoints);
          setCombo(prev => prev + 1);
          
          const nextShapes = [...availableShapes];
          nextShapes[draggedShapeIndex] = null;
          refreshPiecesIfNeeded(nextShapes, clearedGrid);
        }, 400);
      } else {
        setGrid(nextGrid);
        setScore(prev => prev + points);
        addXp(points);
        setCombo(0);
        const nextShapes = [...availableShapes];
        nextShapes[draggedShapeIndex] = null;
        refreshPiecesIfNeeded(nextShapes, nextGrid);
      }
    }
    
    setDraggedShapeIndex(null);
    setHoverCell(null);
  };

  const startDailyChallenge = async () => {
    setIsLoadingChallenge(true);
    try {
      const avg = statsRef.current.gamesPlayed > 0 ? statsRef.current.totalScore / statsRef.current.gamesPlayed : score;
      const challenge = await generateDailyChallengeLevel({
        playerPerformance: {
          averageScore: avg,
          difficultyPreference: 'medium'
        }
      });
      
      const convertedGrid: Grid = challenge.grid.map(row => row.map(cell => cell === 1 ? 1 : null));
      setGrid(convertedGrid);
      setDailyChallenge({ message: challenge.challengeMessage, difficulty: challenge.difficulty });
      setScore(0);
      setCombo(0);
      setIsGameOver(false);
      setAvailableShapes(getRandomShapes());
    } catch (err) {
      console.error("AI Generation Error", err);
    } finally {
      setIsLoadingChallenge(false);
    }
  };

  const resetGame = () => {
    statsRef.current.totalScore += score;
    statsRef.current.gamesPlayed += 1;
    localStorage.setItem('gridglow-stats', JSON.stringify(statsRef.current));

    setGrid(createEmptyGrid());
    setAvailableShapes(getRandomShapes());
    setScore(0);
    setCombo(0);
    setIsGameOver(false);
    setDailyChallenge(null);
  };

  // Prevent rendering before hydration to avoid mismatches
  if (!hasHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground font-body overflow-hidden">
      
      {/* Header & Level Info */}
      <div className="w-full max-w-[420px] mb-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="font-headline text-2xl font-bold tracking-tight text-primary glitch-text">GRID<span className="text-secondary">GLOW</span></h1>
            <div className="flex items-center gap-2 mt-1">
               <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded font-bold uppercase tracking-wider">Level {level}</span>
               <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-primary transition-all duration-500" 
                   style={{ width: `${(xp / (level * 1000)) * 100}%` }}
                 />
               </div>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <p className="text-[9px] text-muted-foreground uppercase font-bold flex items-center justify-end gap-1">
                <Trophy className="w-2.5 h-2.5 text-yellow-500" /> Best
              </p>
              <p className="font-headline text-lg font-bold">{highScore.toLocaleString()}</p>
            </div>
            <div className="text-right min-w-[70px]">
              <p className="text-[9px] text-muted-foreground uppercase font-bold flex items-center justify-end gap-1">
                <Star className="w-2.5 h-2.5 text-secondary" /> Score
              </p>
              <p className="font-headline text-lg font-bold text-secondary">{score.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Challenge Status */}
      {dailyChallenge && (
        <Card className="w-full max-w-[420px] mb-4 p-3 daily-challenge-bg border-secondary/30 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-1 opacity-20">
            <BrainCircuit className="w-12 h-12" />
          </div>
          <div className="relative z-10 flex items-start gap-3">
            <div className="bg-secondary/20 p-2 rounded-lg shrink-0">
              <Sparkles className="w-4 h-4 text-secondary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-secondary">Neural Challenge: {dailyChallenge.difficulty}</h3>
              </div>
              <p className="text-xs text-foreground/90 italic mt-1 leading-relaxed font-medium">"{dailyChallenge.message}"</p>
            </div>
          </div>
        </Card>
      )}

      {/* The Game Grid */}
      <div className="relative group">
        <div 
          className="grid grid-cols-8 grid-rows-8 gap-1 p-2 bg-card rounded-2xl border border-primary/20 shadow-2xl relative overflow-hidden glow-ring"
          style={{ width: 'min(90vw, 400px)', height: 'min(90vw, 400px)' }}
        >
          {grid.map((row, r) => row.map((cell, c) => {
            const isClearing = clearingLines.rows.includes(r) || clearingLines.cols.includes(c);
            
            // Placement Ghost Logic
            const isGhost = draggedShapeIndex !== null && hoverCell && 
                            canPlaceShape(grid, availableShapes[draggedShapeIndex]!, hoverCell.r, hoverCell.c) &&
                            availableShapes[draggedShapeIndex]!.blocks.some(([dr, dc]) => hoverCell.r + dr === r && hoverCell.c + dc === c);

            return (
              <div
                key={`${r}-${c}`}
                className={cn(
                  "grid-cell w-full h-full rounded-sm relative",
                  isClearing && "animate-line-clear z-20"
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoverCell({ r, c });
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  setHoverCell({ r, c });
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDrop(r, c);
                }}
              >
                {cell !== null && !isClearing && (
                  <div className="absolute inset-0 block-unit m-0.5 animate-in fade-in zoom-in duration-300" />
                )}
                {isGhost && cell === null && (
                   <div className="absolute inset-0 block-unit m-0.5 opacity-30 scale-90 border-2 border-white/20 animate-pulse" />
                )}
              </div>
            );
          }))}
        </div>

        {/* Combo Feedback */}
        {combo > 1 && (
          <div className="absolute -right-16 top-1/2 -translate-y-1/2 flex flex-col items-center animate-combo">
            <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-base font-black shadow-xl border-2 border-white/30">
              x{combo}
            </div>
            <p className="text-[10px] font-black uppercase text-primary mt-1 tracking-tighter italic">COMBO BOOST</p>
          </div>
        )}
      </div>

      {/* Piece Slots */}
      <div className="w-full max-w-[420px] mt-8 space-y-6">
        <div className="flex justify-around items-center h-[130px] bg-muted/20 rounded-3xl border border-white/5 p-4 backdrop-blur-md">
          {availableShapes.map((shape, i) => (
            <div key={i} className="flex items-center justify-center w-1/3 min-h-[90px] relative">
              {shape ? (
                <BlockPiece 
                  shape={shape} 
                  index={i} 
                  onDragStart={() => setDraggedShapeIndex(i)}
                  onDragEnd={() => {
                    setDraggedShapeIndex(null);
                    setHoverCell(null);
                  }}
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-primary/20" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1 h-14 border-primary/20 bg-muted/10 rounded-2xl hover:bg-muted/20 transition-all text-xs font-bold uppercase tracking-widest"
            onClick={resetGame}
          >
            <RefreshCw className="mr-2 w-4 h-4 opacity-50" />
            Recalibrate
          </Button>
          <Button 
            className="flex-[1.5] h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl shadow-[0_8px_30px_rgb(154,82,242,0.3)] transition-all active:scale-95 group text-xs font-bold uppercase tracking-widest"
            onClick={startDailyChallenge}
            disabled={isLoadingChallenge}
          >
            {isLoadingChallenge ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 w-4 h-4 group-hover:animate-spin" />
            )}
            Daily Architect
          </Button>
        </div>
      </div>

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-500">
          <Card className="max-w-[380px] w-full p-8 border-primary/30 bg-card/50 shadow-2xl text-center space-y-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-primary/30" />
            <div className="flex justify-center">
              <div className="bg-primary/10 border border-primary/20 p-5 rounded-2xl glow-ring">
                <Target className="w-12 h-12 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="font-headline text-3xl font-black italic tracking-tighter">SIMULATION ENDED</h2>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-[0.3em]">Status: Out of Valid Moves</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 p-4 rounded-2xl border border-white/5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Final Score</p>
                <p className="font-headline text-2xl font-bold text-secondary">{score.toLocaleString()}</p>
              </div>
              <div className="bg-muted/30 p-4 rounded-2xl border border-white/5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Max Level</p>
                <p className="font-headline text-2xl font-bold">{level}</p>
              </div>
            </div>

            <Button className="w-full h-16 bg-primary text-primary-foreground text-lg font-black italic rounded-2xl shadow-xl hover:scale-105 transition-transform" onClick={resetGame}>
              RE-ENTER GRID
            </Button>
          </Card>
        </div>
      )}

      <footer className="mt-auto py-6 flex items-center gap-4 opacity-40">
        <div className="flex items-center gap-1.5">
           <BarChart3 className="w-3 h-3" />
           <span className="text-[9px] font-black uppercase tracking-widest">Stats Online</span>
        </div>
        <div className="w-1 h-1 bg-muted-foreground rounded-full" />
        <p className="text-[9px] uppercase tracking-[0.2em] font-black">GridGlow Core v3.0</p>
      </footer>
    </div>
  );
}
