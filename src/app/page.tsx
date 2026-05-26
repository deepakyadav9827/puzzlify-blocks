"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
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
import { Trophy, RefreshCw, Zap, Star, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GridGlowGame() {
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  // Initialize with nulls to avoid hydration mismatch from random generation during SSR
  const [availableShapes, setAvailableShapes] = useState<(Shape | null)[]>([null, null, null]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [dailyChallenge, setDailyChallenge] = useState<{ message: string, difficulty: string } | null>(null);
  
  // Dragging state
  const [draggedShapeIndex, setDraggedShapeIndex] = useState<number | null>(null);
  const [hoverCell, setHoverCell] = useState<{ r: number, c: number } | null>(null);
  const [clearingLines, setClearingLines] = useState<{ rows: number[], cols: number[] }>({ rows: [], cols: [] });

  // Persistent stats for AI
  const statsRef = useRef({
    totalScore: 0,
    gamesPlayed: 0
  });

  useEffect(() => {
    const saved = localStorage.getItem('gridglow-highscore');
    if (saved) setHighScore(parseInt(saved));
    
    const savedStats = localStorage.getItem('gridglow-stats');
    if (savedStats) statsRef.current = JSON.parse(savedStats);

    // Randomize pieces only after mounting on the client to prevent hydration mismatch
    setAvailableShapes(getRandomShapes());
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('gridglow-highscore', score.toString());
    }
  }, [score, highScore]);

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
        
        // Wait for animation
        setTimeout(() => {
          const clearedGrid = clearLines(nextGrid, rows, cols);
          setGrid(clearedGrid);
          setClearingLines({ rows: [], cols: [] });
          
          const multiplier = rows.length + cols.length;
          const linePoints = multiplier * multiplier * 100;
          setScore(prev => prev + points + linePoints);
          setCombo(prev => prev + 1);
          
          const nextShapes = [...availableShapes];
          nextShapes[draggedShapeIndex] = null;
          refreshPiecesIfNeeded(nextShapes, clearedGrid);
        }, 400);
      } else {
        setGrid(nextGrid);
        setScore(prev => prev + points);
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
      const avg = statsRef.current.gamesPlayed > 0 ? statsRef.current.totalScore / statsRef.current.gamesPlayed : 0;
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
      // Error is handled globally by listener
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

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground font-body">
      
      {/* HUD / Header */}
      <div className="w-full max-w-[450px] mb-8 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="font-headline text-3xl font-bold tracking-tight text-primary glitch-text">GRID<span className="text-secondary">GLOW</span></h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">Kinetic Puzzle Engine v2.5</p>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground uppercase font-bold flex items-center justify-end gap-1">
              <Trophy className="w-3 h-3 text-yellow-500" /> High Score
            </p>
            <p className="font-headline text-xl font-bold">{highScore.toLocaleString()}</p>
          </div>
          <div className="text-right min-w-[80px]">
            <p className="text-[10px] text-muted-foreground uppercase font-bold flex items-center justify-end gap-1">
              <Star className="w-3 h-3 text-secondary" /> Score
            </p>
            <p className="font-headline text-xl font-bold text-secondary animate-in fade-in slide-in-from-right-2">{score.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Daily Challenge Banner */}
      {dailyChallenge && (
        <Card className="w-full max-w-[450px] mb-4 p-3 daily-challenge-bg border-secondary/30 flex items-start gap-3 animate-in fade-in slide-in-from-top-4">
          <div className="bg-secondary/20 p-2 rounded-lg">
            <Zap className="w-5 h-5 text-secondary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">Daily Protocol: {dailyChallenge.difficulty}</h3>
              <span className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded-full border border-secondary/20">Active</span>
            </div>
            <p className="text-sm text-foreground/80 italic mt-1 leading-relaxed">{dailyChallenge.message}</p>
          </div>
        </Card>
      )}

      {/* Main Grid Area */}
      <div className="relative group">
        <div 
          className="grid grid-cols-8 grid-rows-8 gap-1 p-2 bg-card rounded-xl border border-primary/20 shadow-2xl relative overflow-hidden"
          style={{ width: 'min(90vw, 400px)', height: 'min(90vw, 400px)' }}
        >
          {/* Glowing accents behind grid */}
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(154,82,242,0.05)_0%,transparent_70%)] pointer-events-none" />
          
          {grid.map((row, r) => row.map((cell, c) => {
            const isClearing = clearingLines.rows.includes(r) || clearingLines.cols.includes(c);
            const isHovered = draggedShapeIndex !== null && hoverCell && 
                              canPlaceShape(grid, availableShapes[draggedShapeIndex]!, hoverCell.r, hoverCell.c) &&
                              availableShapes[draggedShapeIndex]!.blocks.some(([dr, dc]) => hoverCell.r + dr === r && hoverCell.c + dc === c);

            return (
              <div
                key={`${r}-${c}`}
                className={cn(
                  "grid-cell w-full h-full rounded-sm relative transition-all duration-300",
                  isHovered && "bg-primary/20 scale-95",
                  isClearing && "animate-line-clear z-20"
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoverCell({ r, c });
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDrop(r, c);
                }}
              >
                {cell !== null && !isClearing && (
                  <div className="absolute inset-0 block-unit m-0.5 animate-in zoom-in-75 duration-300" />
                )}
                {isClearing && cell !== null && (
                   <div className="absolute inset-0 block-unit m-0.5 opacity-50 bg-white" />
                )}
              </div>
            );
          }))}
        </div>

        {/* Combo Multiplier UI */}
        {combo > 1 && (
          <div className="absolute -right-12 top-1/2 -translate-y-1/2 flex flex-col items-center animate-bounce">
            <div className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-bold shadow-lg border-2 border-white/20">
              x{combo}
            </div>
            <p className="text-[10px] font-bold uppercase text-primary mt-1">COMBO</p>
          </div>
        )}
      </div>

      {/* Controls & Pieces */}
      <div className="w-full max-w-[450px] mt-8 flex flex-col gap-6">
        
        {/* Available Pieces */}
        <div className="flex justify-around items-center h-[120px] bg-muted/30 rounded-2xl border border-white/5 p-4 backdrop-blur-sm">
          {availableShapes.map((shape, i) => (
            <div key={i} className="flex items-center justify-center w-1/3 min-h-[80px]">
              {shape ? (
                <BlockPiece 
                  shape={shape} 
                  index={i} 
                  onDragStart={() => setDraggedShapeIndex(i)} 
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/5 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-muted-foreground/30 animate-spin" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Global Actions */}
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            className="flex-1 h-12 border-primary/30 hover:bg-primary/10 group rounded-xl"
            onClick={resetGame}
          >
            <RefreshCw className="mr-2 w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
            Restart Engine
          </Button>
          <Button 
            className="flex-1 h-12 bg-primary hover:bg-primary/90 rounded-xl shadow-[0_0_20px_rgba(154,82,242,0.3)] group"
            onClick={startDailyChallenge}
            disabled={isLoadingChallenge}
          >
            {isLoadingChallenge ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 w-4 h-4 group-hover:scale-125 transition-transform" />
            )}
            {isLoadingChallenge ? "Synthesizing..." : "Daily Architect"}
          </Button>
        </div>
      </div>

      {/* Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-500">
          <Card className="max-w-[400px] w-full p-8 border-primary/40 bg-card shadow-2xl text-center space-y-6">
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-primary blur-2xl opacity-20 animate-pulse" />
                <div className="bg-primary/10 border border-primary/20 p-4 rounded-full">
                  <Zap className="w-12 h-12 text-primary" />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h2 className="font-headline text-3xl font-bold tracking-tight">SYSTEM HALTED</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">No valid vectors remain for the current piece selection. Energy sequence exhausted.</p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="bg-muted/50 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Final Energy</p>
                <p className="font-headline text-2xl font-bold text-secondary">{score}</p>
              </div>
              <div className="bg-muted/50 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Highest Peak</p>
                <p className="font-headline text-2xl font-bold">{highScore}</p>
              </div>
            </div>

            <Button 
              className="w-full h-14 bg-primary hover:bg-primary/90 text-lg font-bold rounded-xl shadow-lg"
              onClick={resetGame}
            >
              Initialize New Sequence
            </Button>
          </Card>
        </div>
      )}

      {/* Footer / Info */}
      <footer className="mt-auto py-8 opacity-30 text-[10px] uppercase tracking-[0.2em] font-bold">
        GridGlow Neural Interface © 2024
      </footer>
    </div>
  );
}
