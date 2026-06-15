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
import { getLevel, Level, INITIAL_LEVEL_COUNT } from '@/lib/levels';
import { BlockPiece } from '@/components/game/BlockPiece';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Trophy, 
  RefreshCw, 
  Loader2, 
  Target,
  Hammer,
  Bomb,
  Zap,
  Blocks,
  Timer,
  LayoutGrid,
  Gamepad2,
  Lock,
  ChevronLeft,
  CheckCircle2,
  Play,
  Sparkles,
  BrainCircuit
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateDailyChallengeLevel } from '@/ai/flows/generate-daily-challenge-level';

type GameMode = 'unlimited' | 'level' | 'daily';
type View = 'menu' | 'playing' | 'level-select';

export default function PuzzlifyBlocks() {
  const [view, setView] = useState<View>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('unlimited');
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [showLevelIntro, setShowLevelIntro] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [availableShapes, setAvailableShapes] = useState<(Shape | null)[]>([null, null, null]);
  const [score, setScore] = useState(0);
  const [linesCleared, setLinesCleared] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  
  const SHUFFLE_INTERVAL = 20;
  const [shuffleTimer, setShuffleTimer] = useState<number | null>(null);

  const [powerups, setPowerups] = useState({
    hammer: 3,
    bomb: 2,
    shuffle: 1
  });
  const [activePowerup, setActivePowerup] = useState<'hammer' | 'bomb' | null>(null);

  const [draggedShapeIndex, setDraggedShapeIndex] = useState<number | null>(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [hoverCell, setHoverCell] = useState<{ r: number, c: number } | null>(null);
  const [clearingLines, setClearingLines] = useState<{ rows: number[], cols: number[] }>({ rows: [], cols: [] });
  const [hasHydrated, setHasHydrated] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const gridRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    setHasHydrated(true);
    const savedHighScore = localStorage.getItem('puzzlify-highscore');
    if (savedHighScore) setHighScore(parseInt(savedHighScore));
    
    const savedUnlocked = localStorage.getItem('puzzlify-unlocked');
    if (savedUnlocked) setUnlockedLevel(parseInt(savedUnlocked));
  }, []);

  useEffect(() => {
    if (score >= 1000 && shuffleTimer === null && gameMode === 'unlimited') {
      setShuffleTimer(SHUFFLE_INTERVAL);
    }
  }, [score, shuffleTimer, gameMode]);

  useEffect(() => {
    if (shuffleTimer === null || isGameOver || isLevelComplete || showLevelIntro) return;

    const intervalId = setInterval(() => {
      setShuffleTimer(prev => {
        if (prev !== null && prev <= 1) return 0;
        return prev !== null ? prev - 1 : null;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [shuffleTimer, isGameOver, isLevelComplete, showLevelIntro]);

  useEffect(() => {
    if (shuffleTimer === 0) {
      setAvailableShapes(getRandomShapes());
      setShuffleTimer(SHUFFLE_INTERVAL);
    }
  }, [shuffleTimer]);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('puzzlify-highscore', score.toString());
    }
  }, [score, highScore]);

  const getRemainingBlocks = useCallback((currentGrid: Grid) => {
    return currentGrid.flat().filter(cell => cell !== null).length;
  }, []);

  const checkLevelProgress = useCallback((newScore: number, newLines: number, newGrid: Grid) => {
    if ((gameMode !== 'level' && gameMode !== 'daily') || !currentLevel) return;

    const obj = currentLevel.objective;
    let complete = false;

    if (obj.type === 'score' && newScore >= obj.target) complete = true;
    if (obj.type === 'lines' && newLines >= obj.target) complete = true;
    if (obj.type === 'clear_grid') {
      const remaining = getRemainingBlocks(newGrid);
      if (remaining === 0) complete = true;
    }

    if (complete) {
      setIsLevelComplete(true);
      if (gameMode === 'level') {
        const nextUnlocked = currentLevel.id + 1;
        if (nextUnlocked > unlockedLevel) {
          setUnlockedLevel(nextUnlocked);
          localStorage.setItem('puzzlify-unlocked', nextUnlocked.toString());
        }
      }
    }
  }, [gameMode, currentLevel, unlockedLevel, getRemainingBlocks]);

  const startUnlimited = () => {
    setGameMode('unlimited');
    setView('playing');
    resetGameState();
    setShowLevelIntro(false);
  };

  const startLevel = (lvl: Level) => {
    setCurrentLevel(lvl);
    setGameMode('level');
    setView('playing');
    resetGameState(lvl);
    setShowLevelIntro(true);
  };

  const startDailyChallenge = async () => {
    setIsAiLoading(true);
    try {
      const dailyData = await generateDailyChallengeLevel({
        playerPerformance: {
          averageScore: score || 500,
          difficultyPreference: unlockedLevel > 10 ? 'hard' : unlockedLevel > 5 ? 'medium' : 'easy'
        }
      });

      const dailyLevel: Level = {
        id: 0,
        title: "DAILY ARCHITECT",
        description: dailyData.challengeMessage,
        objective: { type: 'clear_grid', target: 0 },
        startingGrid: dailyData.grid,
        hint: dailyData.challengeMessage,
        isDaily: true
      };

      setCurrentLevel(dailyLevel);
      setGameMode('daily');
      setView('playing');
      resetGameState(dailyLevel);
      setShowLevelIntro(true);
    } catch (error) {
      console.error("AI Generation failed", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const resetGameState = (lvl?: Level) => {
    const initialGrid = lvl?.startingGrid ? lvl.startingGrid.map(row => [...row]) : createEmptyGrid();
    setGrid(initialGrid);
    setAvailableShapes(getRandomShapes());
    setScore(0);
    setLinesCleared(0);
    setCombo(0);
    setStreak(0);
    setIsGameOver(false);
    setIsLevelComplete(false);
    setShuffleTimer(null);
    setActivePowerup(null);
  };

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
    const activeShapes = newShapes.filter(s => s !== null);
    if (activeShapes.length === 0) {
      const fresh = getRandomShapes();
      setAvailableShapes(fresh);
      if (shuffleTimer !== null) setShuffleTimer(SHUFFLE_INTERVAL);
      if (!checkValidMoves(currentGrid, fresh)) setIsGameOver(true);
    } else {
      setAvailableShapes(newShapes);
      if (!checkValidMoves(currentGrid, newShapes)) setIsGameOver(true);
    }
  }, [shuffleTimer]);

  const handlePointerDown = (index: number, e: React.PointerEvent) => {
    if (availableShapes[index] && !showLevelIntro) {
      const rect = e.currentTarget.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
      setDraggedShapeIndex(index);
      setDragPosition({ x: e.clientX, y: e.clientY });
      
      if (gridRef.current) gridRectRef.current = gridRef.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (draggedShapeIndex === null) return;
    setDragPosition({ x: e.clientX, y: e.clientY });

    const rect = gridRectRef.current;
    if (rect) {
      const cellSize = (rect.width - 24) / 8;
      const relativeX = e.clientX - rect.left - 12;
      const relativeY = e.clientY - rect.top - 12;

      const r = Math.round((relativeY - dragOffset.y) / cellSize);
      const c = Math.round((relativeX - dragOffset.x) / cellSize);

      if (r >= -2 && r < 10 && c >= -2 && c < 10) {
        if (hoverCell?.r !== r || hoverCell?.c !== c) setHoverCell({ r, c });
      } else {
        if (hoverCell !== null) setHoverCell(null);
      }
    }
  }, [draggedShapeIndex, dragOffset, hoverCell]);

  const handlePointerUp = useCallback(() => {
    if (draggedShapeIndex === null) return;

    const shape = availableShapes[draggedShapeIndex];
    if (shape && hoverCell) {
      const { r, c } = hoverCell;
      if (canPlaceShape(grid, shape, r, c)) {
        let nextGrid = placeShape(grid, shape, r, c);
        const points = shape.blocks.length * 10;
        
        const { rows, cols } = findCompletedLines(nextGrid);
        
        if (rows.length > 0 || cols.length > 0) {
          setClearingLines({ rows, cols });
          if (rows.length + cols.length >= 2) setIsShaking(true);
          
          setTimeout(() => {
            const clearedGrid = clearLines(nextGrid, rows, cols);
            setGrid(clearedGrid);
            setClearingLines({ rows: [], cols: [] });
            setIsShaking(false);
            
            const multiplier = rows.length + cols.length;
            const linePoints = (multiplier * multiplier * 100) + (combo * 50) + (streak * 100);
            
            const finalScore = score + points + linePoints;
            const finalLines = linesCleared + multiplier;
            
            setScore(finalScore);
            setLinesCleared(finalLines);
            addXp(points + linePoints);
            setCombo(prev => prev + 1);
            setStreak(prev => prev + 1);
            
            checkLevelProgress(finalScore, finalLines, clearedGrid);

            const nextShapes = [...availableShapes];
            nextShapes[draggedShapeIndex] = null;
            refreshPiecesIfNeeded(nextShapes, clearedGrid);
          }, 300);
        } else {
          setGrid(nextGrid);
          const finalScore = score + points;
          setScore(finalScore);
          addXp(points);
          setCombo(0);
          setStreak(0);
          
          checkLevelProgress(finalScore, linesCleared, nextGrid);

          const nextShapes = [...availableShapes];
          nextShapes[draggedShapeIndex] = null;
          refreshPiecesIfNeeded(nextShapes, nextGrid);
        }
      }
    }

    setDraggedShapeIndex(null);
    setHoverCell(null);
    gridRectRef.current = null;
  }, [draggedShapeIndex, availableShapes, hoverCell, grid, score, linesCleared, combo, streak, refreshPiecesIfNeeded, addXp, checkLevelProgress]);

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

  const useShuffle = () => {
    if (powerups.shuffle <= 0) return;
    setAvailableShapes(getRandomShapes());
    setPowerups(prev => ({ ...prev, shuffle: prev.shuffle - 1 }));
    if (shuffleTimer !== null) setShuffleTimer(SHUFFLE_INTERVAL);
  };

  const handleCellClick = (r: number, c: number) => {
    if (!activePowerup) return;
    const nextGrid = grid.map(row => [...row]);

    if (activePowerup === 'hammer') {
      nextGrid[r][c] = null;
      setPowerups(prev => ({ ...prev, hammer: Math.max(0, prev.hammer - 1) }));
    } else if (activePowerup === 'bomb') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) nextGrid[nr][nc] = null;
        }
      }
      setPowerups(prev => ({ ...prev, bomb: Math.max(0, prev.bomb - 1) }));
    }
    setGrid(nextGrid);
    setActivePowerup(null);
    checkLevelProgress(score, linesCleared, nextGrid);
  };

  const blocksRemaining = getRemainingBlocks(grid);
  const totalStartingBlocks = currentLevel?.startingGrid?.flat().filter(c => c !== null).length || 1;
  const clearGridProgress = currentLevel?.objective.type === 'clear_grid' 
    ? Math.max(0, 100 - (blocksRemaining / totalStartingBlocks) * 100) 
    : 0;

  if (!hasHydrated) return <div className="flex items-center justify-center min-h-screen bg-background"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (view === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6 space-y-8">
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <div className="relative bg-gradient-to-br from-primary to-secondary p-6 rounded-[2.5rem] shadow-[0_0_50px_rgba(59,130,246,0.3)] animate-pulse">
              <Blocks className="w-20 h-20 text-white" />
            </div>
          </div>
          <h1 className="font-headline text-5xl font-black tracking-tighter text-white uppercase">
            PUZZLIFY <span className="text-primary italic">BLOCKS</span>
          </h1>
          <p className="text-muted-foreground text-sm font-medium tracking-widest uppercase">Simulation Interface</p>
        </div>

        <div className="grid grid-cols-1 gap-4 w-full max-w-[400px]">
          <Button 
            className="h-24 rounded-[2rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:scale-[1.02] transition-all flex items-center justify-start px-8 gap-6 group"
            onClick={startUnlimited}
          >
            <div className="bg-primary/10 p-4 rounded-2xl group-hover:bg-primary/20 transition-colors">
              <Gamepad2 className="w-8 h-8 text-primary" />
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">Unlimited</h3>
              <p className="text-xs text-muted-foreground">High-score protocol</p>
            </div>
          </Button>

          <Button 
            className="h-24 rounded-[2rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:scale-[1.02] transition-all flex items-center justify-start px-8 gap-6 group"
            onClick={() => setView('level-select')}
          >
            <div className="bg-secondary/10 p-4 rounded-2xl group-hover:bg-secondary/20 transition-colors">
              <LayoutGrid className="w-8 h-8 text-secondary" />
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">Adventure</h3>
              <p className="text-xs text-muted-foreground">Infinite progression</p>
            </div>
          </Button>

          <Button 
            disabled={isAiLoading}
            className="h-24 rounded-[2rem] bg-gradient-to-r from-accent/10 to-transparent border border-accent/20 hover:bg-accent/20 hover:scale-[1.02] transition-all flex items-center justify-start px-8 gap-6 group overflow-hidden"
            onClick={startDailyChallenge}
          >
            <div className="bg-accent/20 p-4 rounded-2xl group-hover:bg-accent/30 transition-colors relative">
              {isAiLoading ? <Loader2 className="w-8 h-8 text-accent animate-spin" /> : <Sparkles className="w-8 h-8 text-accent animate-pulse" />}
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">Daily Architect</h3>
              <p className="text-xs text-muted-foreground">{isAiLoading ? 'Synthesizing...' : 'AI-Generated Level'}</p>
            </div>
          </Button>
        </div>

        <div className="flex items-center gap-8 opacity-40 mt-4">
           <div className="flex items-center gap-2"><Trophy className="w-4 h-4" /><span className="text-xs font-bold">{highScore}</span></div>
           <div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4" /><span className="text-xs font-bold">{unlockedLevel - 1} Clear</span></div>
        </div>
      </div>
    );
  }

  if (view === 'level-select') {
    const displayLevels = Array.from({ length: Math.max(INITIAL_LEVEL_COUNT, unlockedLevel + 10) }, (_, i) => getLevel(i + 1));
    
    return (
      <div className="flex flex-col min-h-screen bg-background p-6">
        <div className="flex items-center gap-4 mb-8">
           <Button variant="ghost" size="icon" onClick={() => setView('menu')} className="rounded-full bg-white/5 h-12 w-12 hover:bg-white/10">
             <ChevronLeft className="w-6 h-6" />
           </Button>
           <h2 className="text-3xl font-black italic tracking-tighter">PROTOCOLS</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full max-w-[800px] mx-auto overflow-y-auto pb-12 pr-2">
          {displayLevels.map((lvl) => {
            const isLocked = lvl.id > unlockedLevel;
            return (
              <Button
                key={lvl.id}
                disabled={isLocked}
                onClick={() => startLevel(lvl)}
                className={cn(
                  "h-40 rounded-[2.5rem] flex flex-col items-center justify-center gap-2 relative overflow-hidden transition-all duration-300 border",
                  isLocked 
                    ? "bg-white/[0.02] border-white/5 opacity-50 grayscale" 
                    : "bg-white/[0.05] border-white/10 hover:bg-white/[0.1] hover:scale-105 active:scale-95 shadow-xl"
                )}
              >
                {isLocked ? (
                  <Lock className="w-8 h-8 text-muted-foreground opacity-20" />
                ) : (
                  <>
                    <span className="text-4xl font-black italic tracking-tighter opacity-10 absolute -right-2 -bottom-4">{lvl.id}</span>
                    <h4 className="text-[10px] font-black tracking-widest uppercase opacity-40">Level</h4>
                    <span className="text-5xl font-black italic text-primary">{lvl.id}</span>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase text-center px-4 leading-tight">{lvl.title}</p>
                    <div className="mt-2 bg-secondary/10 px-2 py-0.5 rounded-full">
                       <span className="text-[8px] font-black text-secondary tracking-widest">{lvl.objective.type.replace('_', ' ').toUpperCase()}</span>
                    </div>
                  </>
                )}
              </Button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex flex-col items-center min-h-screen p-4 bg-background text-foreground font-body overflow-hidden select-none touch-none",
      isShaking && "shake"
    )}>
      
      <div className="w-full max-w-[420px] mb-4 glass-panel p-4 rounded-3xl mt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setView(gameMode === 'level' ? 'level-select' : 'menu')} className="rounded-xl bg-white/5">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex flex-col">
              <h1 className="font-headline text-lg font-black text-white leading-none uppercase flex items-center gap-2">
                {gameMode === 'unlimited' ? 'UNLIMITED' : gameMode === 'daily' ? 'DAILY CHALLENGE' : `LEVEL ${currentLevel?.id}`}
                {gameMode === 'daily' && <BrainCircuit className="w-4 h-4 text-accent" />}
              </h1>
              <p className="text-[9px] text-primary uppercase font-black tracking-widest mt-1">
                {gameMode === 'unlimited' ? 'Simulation Active' : currentLevel?.title}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-[9px] text-muted-foreground uppercase font-black">Score</p>
            <p className="font-headline text-xl font-black text-white">{score.toLocaleString()}</p>
          </div>
        </div>

        {(gameMode === 'level' || gameMode === 'daily') && currentLevel && (
          <div className="mt-4 p-3 bg-white/5 rounded-2xl border border-white/5 space-y-2">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
              <span className="flex items-center gap-1">
                {currentLevel.objective.type === 'score' ? 'Target Score' : 
                 currentLevel.objective.type === 'lines' ? 'Target Lines' : 
                 'Protocol: Clear Grid'}
              </span>
              <span className="text-secondary">
                {currentLevel.objective.type === 'score' ? `${score} / ${currentLevel.objective.target}` : 
                 currentLevel.objective.type === 'lines' ? `${linesCleared} / ${currentLevel.objective.target}` : 
                 `${blocksRemaining} Units Remaining`}
              </span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-secondary transition-all duration-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" 
                 style={{ 
                   width: currentLevel.objective.type === 'score' 
                     ? `${Math.min(100, (score / currentLevel.objective.target) * 100)}%`
                     : currentLevel.objective.type === 'lines'
                       ? `${Math.min(100, (linesCleared / currentLevel.objective.target) * 100)}%`
                       : `${Math.min(100, clearGridProgress)}%`
                 }} 
               />
            </div>
          </div>
        )}
      </div>

      {shuffleTimer !== null && (
        <div className="w-full max-w-[420px] mb-4 flex items-center justify-between px-6 py-2 glass-panel rounded-2xl border border-primary/20">
           <div className="flex items-center gap-2">
             <Timer className={cn("w-4 h-4", shuffleTimer <= 5 ? "text-destructive animate-pulse" : "text-primary")} />
             <span className="text-[10px] font-black uppercase tracking-widest">System Shuffle</span>
           </div>
           <span className={cn("font-headline font-black text-lg w-6 text-right", shuffleTimer <= 5 && "text-destructive animate-bounce")}>
             {shuffleTimer}
           </span>
        </div>
      )}

      <div className="relative">
        <div 
          ref={gridRef}
          className="grid grid-cols-8 grid-rows-8 gap-1.5 p-3 glass-panel rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden"
          style={{ width: 'min(90vw, 400px)', height: 'min(90vw, 400px)' }}
        >
          {grid.map((row, r) => row.map((cell, c) => {
            const isClearing = clearingLines.rows.includes(r) || clearingLines.cols.includes(c);
            let ghostType: 'valid' | 'invalid' | null = null;
            
            if (draggedShapeIndex !== null && hoverCell) {
              const shape = availableShapes[draggedShapeIndex];
              if (shape) {
                const isValid = canPlaceShape(grid, shape, hoverCell.r, hoverCell.c);
                const isPart = shape.blocks.some(([dr, dc]) => (hoverCell.r + dr === r) && (hoverCell.c + dc === c));
                if (isPart) ghostType = isValid ? 'valid' : 'invalid';
              }
            }

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  "grid-cell w-full h-full rounded-md relative cursor-pointer", 
                  isClearing && "animate-line-burst z-20",
                  activePowerup && "hover:bg-white/10"
                )}
              >
                {cell !== null && !isClearing && <div className="absolute inset-0 block-unit m-0.5 animate-in fade-in zoom-in duration-300 neon-glow" />}
                {ghostType === 'valid' && <div className="absolute inset-0 block-ghost-valid m-0.5" />}
                {ghostType === 'invalid' && <div className="absolute inset-0 block-ghost-invalid m-0.5" />}
              </div>
            );
          }))}
        </div>
        {combo > 1 && (
          <div className="absolute -right-8 top-1/4 animate-combo pointer-events-none">
            <div className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-xl font-black shadow-2xl border-2 border-white/40 italic">COMBO x{combo}</div>
          </div>
        )}
      </div>

      <div className="w-full max-w-[420px] mt-6 space-y-6">
        <div className="flex justify-around items-center px-4 py-2 glass-panel rounded-2xl border border-white/5">
           <Button 
            variant="ghost" className={cn("flex flex-col h-14 w-14 gap-1 rounded-xl transition-all", activePowerup === 'hammer' && "bg-primary text-white scale-110 shadow-[0_0_20px_rgba(59,130,246,0.5)]")}
            onClick={() => setActivePowerup(activePowerup === 'hammer' ? null : 'hammer')} disabled={powerups.hammer <= 0}
           >
             <Hammer className="w-5 h-5" /><span className="text-[8px] font-black">{powerups.hammer}</span>
           </Button>
           <Button 
            variant="ghost" className={cn("flex flex-col h-14 w-14 gap-1 rounded-xl transition-all", activePowerup === 'bomb' && "bg-accent text-white scale-110 shadow-[0_0_20px_rgba(244,63,94,0.5)]")}
            onClick={() => setActivePowerup(activePowerup === 'bomb' ? null : 'bomb')} disabled={powerups.bomb <= 0}
           >
             <Bomb className="w-5 h-5" /><span className="text-[8px] font-black">{powerups.bomb}</span>
           </Button>
           <Button variant="ghost" className="flex flex-col h-14 w-14 gap-1 rounded-xl" onClick={useShuffle} disabled={powerups.shuffle <= 0}>
             <Zap className="w-5 h-5 text-yellow-400" /><span className="text-[8px] font-black">{powerups.shuffle}</span>
           </Button>
           <div className="w-px h-10 bg-white/10 mx-2" />
           <Button variant="ghost" className="flex flex-col h-14 w-14 gap-1 rounded-xl" onClick={() => resetGameState(currentLevel || undefined)}>
             <RefreshCw className="w-5 h-5 opacity-40" /><span className="text-[8px] font-black opacity-40 uppercase">Retry</span>
           </Button>
        </div>

        <div className="flex justify-around items-center h-[140px] glass-panel rounded-[2rem] border border-white/5 p-4">
          {availableShapes.map((shape, i) => (
            <div key={i} className="flex items-center justify-center w-1/3 min-h-[100px] relative">
              {shape ? (
                <div 
                  className={cn("transition-all duration-200", draggedShapeIndex === i ? "opacity-0 pointer-events-none" : "opacity-100 scale-100")}
                  onPointerDown={(e) => handlePointerDown(i, e)}
                >
                  <BlockPiece shape={shape} index={i} />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center animate-pulse"><div className="w-2 h-2 rounded-full bg-primary/20" /></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {draggedShapeIndex !== null && availableShapes[draggedShapeIndex] && (
        <div 
          className="fixed pointer-events-none z-[999] opacity-95 scale-110"
          style={{ transform: `translate3d(${dragPosition.x - dragOffset.x}px, ${dragPosition.y - dragOffset.y}px, 0)`, left: 0, top: 0, willChange: 'transform' }}
        >
          <BlockPiece shape={availableShapes[draggedShapeIndex]!} index={-1} isDragging />
        </div>
      )}

      {showLevelIntro && currentLevel && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.05] glass-panel text-center space-y-8 rounded-[3rem] shadow-2xl">
              <div className="flex justify-center">
                 <div className="bg-primary/20 p-6 rounded-full relative">
                    {currentLevel.isDaily ? <Sparkles className="w-12 h-12 text-accent animate-pulse" /> : currentLevel.objective.type === 'clear_grid' ? <Target className="w-12 h-12 text-primary" /> : <Play className="w-12 h-12 text-primary" />}
                 </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase leading-none">
                  {currentLevel.isDaily ? "DAILY CHALLENGE" : `LEVEL ${currentLevel.id}`}
                  <br/>
                  <span className="text-primary">{currentLevel.title}</span>
                </h2>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                   <p className="text-sm font-bold text-white mb-2 uppercase tracking-widest opacity-60">Objective</p>
                   <p className="text-xl font-black text-secondary">
                      {currentLevel.objective.type === 'score' ? `Reach ${currentLevel.objective.target} points` : 
                       currentLevel.objective.type === 'lines' ? `Clear ${currentLevel.objective.target} lines` : 
                       'DECONSTRUCT ALL BLOCKS'}
                   </p>
                </div>
                {currentLevel.hint && (
                  <p className="text-xs text-muted-foreground italic font-medium px-4 leading-relaxed">{currentLevel.hint}</p>
                )}
              </div>
              <Button 
                className="w-full h-16 bg-primary text-primary-foreground text-xl font-black italic rounded-3xl shadow-xl hover:scale-105 active:scale-95 transition-all" 
                onClick={() => setShowLevelIntro(false)}
              >
                INITIALIZE
              </Button>
           </Card>
        </div>
      )}

      {isLevelComplete && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in duration-500">
           <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.02] glass-panel text-center space-y-8 rounded-[3rem]">
              <div className="flex justify-center"><CheckCircle2 className="w-20 h-20 text-secondary animate-bounce" /></div>
              <div className="space-y-2">
                <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase">PROTOCOL FULFILLED</h2>
                <p className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Grid Cleared</p>
              </div>
              <Button 
                className="w-full h-16 bg-secondary text-secondary-foreground text-xl font-black italic rounded-3xl shadow-2xl" 
                onClick={() => {
                  if (gameMode === 'daily') {
                    setView('menu');
                  } else if (currentLevel) {
                    const nextLvl = getLevel(currentLevel.id + 1);
                    startLevel(nextLvl);
                  }
                }}
              >
                {gameMode === 'daily' ? 'RETURN TO BASE' : 'NEXT MISSION'}
              </Button>
           </Card>
        </div>
      )}

      {isGameOver && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-in fade-in duration-700">
          <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.02] glass-panel text-center space-y-10 rounded-[3rem]">
            <div className="flex justify-center"><Target className="w-16 h-16 text-primary" /></div>
            <div className="space-y-3">
              <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase">Game Over</h2>
              <p className="text-[11px] text-muted-foreground font-black uppercase tracking-[0.4em]">Simulation Status: Terminated</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-6 rounded-[2rem]"><p className="text-[10px] uppercase font-black text-muted-foreground mb-2">Score</p><p className="font-headline text-3xl font-black text-secondary">{score.toLocaleString()}</p></div>
              <div className="bg-white/5 p-6 rounded-[2rem]"><p className="text-[10px] uppercase font-black text-muted-foreground mb-2">Best</p><p className="font-headline text-3xl font-black text-primary">{highScore.toLocaleString()}</p></div>
            </div>
            <Button className="w-full h-20 bg-primary text-primary-foreground text-xl font-black italic rounded-3xl shadow-2xl uppercase" onClick={() => resetGameState(currentLevel || undefined)}>Re-Initialize</Button>
          </Card>
        </div>
      )}
    </div>
  );
}
