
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
import { 
  Trophy, 
  RefreshCw, 
  Star, 
  Loader2, 
  Sparkles, 
  BrainCircuit,
  Target,
  Hammer,
  Bomb,
  Zap,
  Volume2,
  VolumeX,
  History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function GridGlowGame() {
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [availableShapes, setAvailableShapes] = useState<(Shape | null)[]>([null, null, null]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [dailyChallenge, setDailyChallenge] = useState<{ message: string, difficulty: string } | null>(null);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isShaking, setIsShaking] = useState(false);
  
  // Powerups state
  const [powerups, setPowerups] = useState({
    hammer: 3,
    bomb: 2,
    shuffle: 1
  });
  const [activePowerup, setActivePowerup] = useState<'hammer' | 'bomb' | null>(null);

  // Drag State (Pointer System)
  const [draggedShapeIndex, setDraggedShapeIndex] = useState<number | null>(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [hoverCell, setHoverCell] = useState<{ r: number, c: number } | null>(null);
  const [clearingLines, setClearingLines] = useState<{ rows: number[], cols: number[] }>({ rows: [], cols: [] });
  const [hasHydrated, setHasHydrated] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef({
    totalScore: 0,
    gamesPlayed: 0,
    blocksPlaced: 0,
    linesCleared: 0,
    maxCombo: 0
  });

  useEffect(() => {
    setHasHydrated(true);
    const saved = localStorage.getItem('gridglow-highscore');
    if (saved) setHighScore(parseInt(saved));
    
    const savedStats = localStorage.getItem('gridglow-stats');
    if (savedStats) statsRef.current = JSON.parse(savedStats);

    setAvailableShapes(getRandomShapes());
  }, []);

  const saveStats = useCallback(() => {
    localStorage.setItem('gridglow-stats', JSON.stringify(statsRef.current));
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('gridglow-highscore', score.toString());
    }
  }, [score, highScore]);

  const addXp = useCallback((amount: number) => {
    setXp(prevXp => {
      const nextXp = prevXp + amount;
      const threshold = level * 1000;
      if (nextXp >= threshold) {
        setLevel(l => l + 1);
        playSound('level-up');
        return nextXp - threshold;
      }
      return nextXp;
    });
  }, [level]);

  const playSound = useCallback((type: string) => {
    if (!isSoundEnabled) return;
    console.log(`Playing sound: ${type}`);
  }, [isSoundEnabled]);

  const refreshPiecesIfNeeded = useCallback((newShapes: (Shape | null)[], currentGrid: Grid) => {
    if (newShapes.every(s => s === null)) {
      const fresh = getRandomShapes();
      setAvailableShapes(fresh);
      if (!checkValidMoves(currentGrid, fresh)) {
        setIsGameOver(true);
        playSound('game-over');
      }
    } else {
      setAvailableShapes(newShapes);
      if (!checkValidMoves(currentGrid, newShapes)) {
        setIsGameOver(true);
        playSound('game-over');
      }
    }
  }, [playSound]);

  // Pointer Event Handlers
  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (draggedShapeIndex === null) return;
    
    setDragPosition({ x: e.clientX, y: e.clientY });

    if (gridRef.current) {
      const rect = gridRef.current.getBoundingClientRect();
      const cellSize = rect.width / 8;
      
      // Calculate which cell is under the mouse
      const r = Math.floor((e.clientY - rect.top) / cellSize);
      const c = Math.floor((e.clientX - rect.left) / cellSize);

      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        setHoverCell({ r, c });
      } else {
        setHoverCell(null);
      }
    }
  }, [draggedShapeIndex]);

  const handlePointerUp = useCallback(() => {
    if (draggedShapeIndex === null) return;

    const shape = availableShapes[draggedShapeIndex];
    if (shape && hoverCell) {
      const { r, c } = hoverCell;
      if (canPlaceShape(grid, shape, r, c)) {
        let nextGrid = placeShape(grid, shape, r, c);
        const points = shape.blocks.length * 10;
        statsRef.current.blocksPlaced += shape.blocks.length;
        
        const { rows, cols } = findCompletedLines(nextGrid);
        
        if (rows.length > 0 || cols.length > 0) {
          setClearingLines({ rows, cols });
          playSound('clear');
          if (rows.length + cols.length >= 2) setIsShaking(true);
          
          setTimeout(() => {
            const clearedGrid = clearLines(nextGrid, rows, cols);
            setGrid(clearedGrid);
            setClearingLines({ rows: [], cols: [] });
            setIsShaking(false);
            
            const multiplier = rows.length + cols.length;
            const comboBonus = combo * 50;
            const streakBonus = streak * 100;
            const linePoints = (multiplier * multiplier * 100) + comboBonus + streakBonus;
            
            setScore(prev => prev + points + linePoints);
            addXp(points + linePoints);
            setCombo(prev => prev + 1);
            setStreak(prev => prev + 1);
            
            statsRef.current.linesCleared += multiplier;
            statsRef.current.maxCombo = Math.max(statsRef.current.maxCombo, combo + 1);
            
            const nextShapes = [...availableShapes];
            nextShapes[draggedShapeIndex] = null;
            refreshPiecesIfNeeded(nextShapes, clearedGrid);
          }, 400);
        } else {
          setGrid(nextGrid);
          setScore(prev => prev + points);
          addXp(points);
          setCombo(0);
          setStreak(0);
          playSound('place');
          const nextShapes = [...availableShapes];
          nextShapes[draggedShapeIndex] = null;
          refreshPiecesIfNeeded(nextShapes, nextGrid);
        }
      }
    }

    setDraggedShapeIndex(null);
    setHoverCell(null);
    saveStats();
  }, [draggedShapeIndex, availableShapes, hoverCell, grid, combo, streak, refreshPiecesIfNeeded, addXp, playSound, saveStats]);

  useEffect(() => {
    if (draggedShapeIndex !== null) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggedShapeIndex, handlePointerMove, handlePointerUp]);

  const handleCellClick = (r: number, c: number) => {
    if (!activePowerup) return;

    if (activePowerup === 'hammer') {
      const nextGrid = grid.map(row => [...row]);
      nextGrid[r][c] = null;
      setGrid(nextGrid);
      setPowerups(prev => ({ ...prev, hammer: Math.max(0, prev.hammer - 1) }));
      playSound('hammer');
    } else if (activePowerup === 'bomb') {
      const nextGrid = grid.map(row => [...row]);
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) nextGrid[nr][nc] = null;
        }
      }
      setGrid(nextGrid);
      setPowerups(prev => ({ ...prev, bomb: Math.max(0, prev.bomb - 1) }));
      playSound('bomb');
    }
    setActivePowerup(null);
  };

  const useShuffle = () => {
    if (powerups.shuffle <= 0) return;
    setAvailableShapes(getRandomShapes());
    setPowerups(prev => ({ ...prev, shuffle: prev.shuffle - 1 }));
    playSound('shuffle');
  };

  const startDailyChallenge = async () => {
    setIsLoadingChallenge(true);
    try {
      const avg = statsRef.current.gamesPlayed > 0 ? statsRef.current.totalScore / statsRef.current.gamesPlayed : score;
      const challenge = await generateDailyChallengeLevel({
        playerPerformance: {
          averageScore: avg,
          difficultyPreference: 'hard'
        }
      });
      
      const convertedGrid: Grid = challenge.grid.map(row => row.map(cell => cell === 1 ? 1 : null));
      setGrid(convertedGrid);
      setDailyChallenge({ message: challenge.challengeMessage, difficulty: challenge.difficulty });
      setScore(0);
      setCombo(0);
      setStreak(0);
      setIsGameOver(false);
      setAvailableShapes(getRandomShapes());
    } catch (err) {
      toast({ variant: 'destructive', title: "Daily Architect failed to load." });
    } finally {
      setIsLoadingChallenge(false);
    }
  };

  const resetGame = () => {
    statsRef.current.totalScore += score;
    statsRef.current.gamesPlayed += 1;
    saveStats();

    setGrid(createEmptyGrid());
    setAvailableShapes(getRandomShapes());
    setScore(0);
    setCombo(0);
    setStreak(0);
    setIsGameOver(false);
    setDailyChallenge(null);
  };

  if (!hasHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className={cn(
      "flex flex-col items-center min-h-screen p-4 bg-background text-foreground font-body overflow-hidden selection-none touch-none",
      isShaking && "shake"
    )}>
      
      {/* HEADER: Score and Progression */}
      <div className="w-full max-w-[420px] mb-4 glass-panel p-4 rounded-3xl mt-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <h1 className="font-headline text-3xl font-black tracking-tighter text-primary neon-glow italic">
              GRID<span className="text-secondary">GLOW</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
               <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">RANK {level}</span>
               <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-700" 
                   style={{ width: `${(xp / (level * 1000)) * 100}%` }}
                 />
               </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <Button 
               variant="ghost" size="icon" className="rounded-full hover:bg-white/10"
               onClick={() => setIsSoundEnabled(!isSoundEnabled)}
             >
               {isSoundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 opacity-50" />}
             </Button>
             <div className="text-right min-w-[80px]">
                <p className="text-[10px] text-muted-foreground uppercase font-black flex items-center justify-end gap-1">
                  <Star className="w-3 h-3 text-yellow-400" /> Score
                </p>
                <p className="font-headline text-2xl font-black text-white">{score.toLocaleString()}</p>
             </div>
          </div>
        </div>
      </div>

      {/* AI CHALLENGE BANNER */}
      {dailyChallenge && (
        <Card className="w-full max-w-[420px] mb-4 p-4 daily-challenge-bg border-primary/20 relative overflow-hidden group glass-panel animate-in slide-in-from-top duration-500">
          <div className="absolute -top-4 -right-4 p-1 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700">
            <BrainCircuit className="w-24 h-24" />
          </div>
          <div className="relative z-10 flex items-start gap-4">
            <div className="bg-primary/20 p-3 rounded-2xl shrink-0 ring-1 ring-primary/30">
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Neural Objective: {dailyChallenge.difficulty}</h3>
              </div>
              <p className="text-sm text-foreground/80 italic mt-1 leading-relaxed font-medium">"{dailyChallenge.message}"</p>
            </div>
          </div>
        </Card>
      )}

      {/* THE GRID */}
      <div className="relative group perspective-1000">
        <div 
          ref={gridRef}
          className="grid grid-cols-8 grid-rows-8 gap-1.5 p-3 glass-panel rounded-[2.5rem] border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
          style={{ width: 'min(90vw, 400px)', height: 'min(90vw, 400px)' }}
        >
          {grid.map((row, r) => row.map((cell, c) => {
            const isClearing = clearingLines.rows.includes(r) || clearingLines.cols.includes(c);
            
            // Ghost Logic (Correctly following current pointer position)
            let ghostType: 'valid' | 'invalid' | null = null;
            if (draggedShapeIndex !== null && hoverCell) {
              const shape = availableShapes[draggedShapeIndex];
              if (shape) {
                const isValid = canPlaceShape(grid, shape, hoverCell.r, hoverCell.c);
                const isPart = shape.blocks.some(([dr, dc]) => (hoverCell.r + dr === r) && (hoverCell.c + dc === c));
                if (isPart) {
                  ghostType = isValid ? 'valid' : 'invalid';
                }
              }
            }

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  "grid-cell w-full h-full rounded-md relative cursor-pointer",
                  isClearing && "animate-line-burst z-20",
                  activePowerup && "hover:bg-primary/10"
                )}
              >
                {cell !== null && !isClearing && (
                  <div className="absolute inset-0 block-unit m-0.5 animate-in fade-in zoom-in duration-300 neon-glow" />
                )}
                {ghostType === 'valid' && cell === null && (
                   <div className="absolute inset-0 block-ghost-valid m-0.5" />
                )}
                {ghostType === 'invalid' && (
                   <div className="absolute inset-0 block-ghost-invalid m-0.5" />
                )}
              </div>
            );
          }))}
        </div>

        {/* FEEDBACK OVERLAYS */}
        {combo > 1 && (
          <div className="absolute -right-8 top-1/4 flex flex-col items-center animate-combo pointer-events-none">
            <div className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-xl font-black shadow-2xl border-2 border-white/40 italic">
              COMBO x{combo}
            </div>
            <p className="text-[10px] font-black uppercase text-primary mt-2 tracking-widest bg-black/40 px-2 py-0.5 rounded-full">Score Boost Active</p>
          </div>
        )}
        {streak > 2 && (
          <div className="absolute -left-8 bottom-1/4 flex flex-col items-center animate-bounce pointer-events-none">
            <div className="bg-accent text-accent-foreground px-4 py-1.5 rounded-full text-sm font-black shadow-2xl border-2 border-white/40 italic">
              STREAK {streak}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM TOOLS & PIECES */}
      <div className="w-full max-w-[420px] mt-6 space-y-6">
        
        {/* POWERUPS TRAY */}
        <div className="flex justify-between items-center px-4 py-2 glass-panel rounded-2xl border border-white/5">
           <Button 
            variant="ghost" 
            className={cn("flex flex-col h-14 w-14 gap-1 rounded-xl transition-all", activePowerup === 'hammer' && "bg-primary text-white scale-110")}
            onClick={() => setActivePowerup(activePowerup === 'hammer' ? null : 'hammer')}
            disabled={powerups.hammer <= 0}
           >
             <Hammer className="w-5 h-5" />
             <span className="text-[8px] font-black">{powerups.hammer}</span>
           </Button>
           <Button 
            variant="ghost" 
            className={cn("flex flex-col h-14 w-14 gap-1 rounded-xl transition-all", activePowerup === 'bomb' && "bg-accent text-white scale-110")}
            onClick={() => setActivePowerup(activePowerup === 'bomb' ? null : 'bomb')}
            disabled={powerups.bomb <= 0}
           >
             <Bomb className="w-5 h-5" />
             <span className="text-[8px] font-black">{powerups.bomb}</span>
           </Button>
           <Button 
            variant="ghost" 
            className="flex flex-col h-14 w-14 gap-1 rounded-xl"
            onClick={useShuffle}
            disabled={powerups.shuffle <= 0}
           >
             <Zap className="w-5 h-5 text-yellow-400" />
             <span className="text-[8px] font-black">{powerups.shuffle}</span>
           </Button>
           <div className="w-px h-10 bg-white/10 mx-2" />
           <Button variant="ghost" className="flex flex-col h-14 w-14 gap-1 rounded-xl" onClick={resetGame}>
             <RefreshCw className="w-5 h-5 opacity-40" />
             <span className="text-[8px] font-black opacity-40">RETRY</span>
           </Button>
        </div>

        {/* PIECE TRAY */}
        <div className="flex justify-around items-center h-[140px] glass-panel rounded-[2rem] border border-white/5 p-4 relative">
          {availableShapes.map((shape, i) => (
            <div key={i} className="flex items-center justify-center w-1/3 min-h-[100px] relative">
              {shape ? (
                <div className={cn(
                  "transition-all duration-300",
                  draggedShapeIndex === i ? "opacity-0 scale-0" : "opacity-100 scale-100"
                )}>
                  <BlockPiece 
                    shape={shape} 
                    index={i} 
                    onPointerDown={(e) => {
                      setDraggedShapeIndex(i);
                      setDragPosition({ x: e.clientX, y: e.clientY });
                    }}
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-primary/20" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* FLOATING DRAGGED PIECE */}
      {draggedShapeIndex !== null && availableShapes[draggedShapeIndex] && (
        <div 
          className="fixed pointer-events-none z-[999] opacity-90 scale-110"
          style={{ 
            left: `${dragPosition.x}px`, 
            top: `${dragPosition.y}px`,
            transform: `translate(-50%, -50%)`
          }}
        >
          <BlockPiece shape={availableShapes[draggedShapeIndex]!} index={-1} />
        </div>
      )}

      {/* GAME OVER MODAL */}
      {isGameOver && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-in fade-in duration-700">
          <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.02] glass-panel text-center space-y-10 relative overflow-hidden rounded-[3rem]">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-secondary" />
            <div className="flex justify-center">
              <div className="bg-primary/10 border border-primary/20 p-6 rounded-[2.5rem] shadow-[0_0_30px_rgba(154,82,242,0.2)]">
                <Target className="w-16 h-16 text-primary" />
              </div>
            </div>
            
            <div className="space-y-3">
              <h2 className="font-headline text-4xl font-black italic tracking-tighter text-white">GRID EXHAUSTED</h2>
              <p className="text-[11px] text-muted-foreground font-black uppercase tracking-[0.4em]">Simulation Status: Terminated</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5">
                <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 tracking-widest">Final Score</p>
                <p className="font-headline text-3xl font-black text-secondary">{score.toLocaleString()}</p>
              </div>
              <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5">
                <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 tracking-widest">Best Score</p>
                <p className="font-headline text-3xl font-black text-primary">{highScore.toLocaleString()}</p>
              </div>
            </div>

            <div className="space-y-4">
              <Button className="w-full h-20 bg-primary text-primary-foreground text-xl font-black italic rounded-3xl shadow-[0_15px_45_px_rgba(154,82,242,0.4)] hover:scale-[1.02] transition-all" onClick={resetGame}>
                RE-INITIALIZE
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* FOOTER: Technical Stats */}
      <footer className="mt-auto py-8 flex items-center gap-6 opacity-30">
        <div className="flex items-center gap-2">
           <History className="w-3 h-3" />
           <span className="text-[9px] font-black uppercase tracking-widest">Core Statistics</span>
        </div>
        <div className="w-1 h-1 bg-white rounded-full" />
        <p className="text-[9px] uppercase tracking-[0.3em] font-black italic">GridGlow Platinum v4.0.2</p>
        <div className="w-1 h-1 bg-white rounded-full" />
        <div className="flex items-center gap-2">
           <Trophy className="w-3 h-3" />
           <span className="text-[9px] font-black uppercase tracking-widest">Rank {Math.floor(highScore / 5000) + 1}</span>
        </div>
      </footer>
    </div>
  );
}
