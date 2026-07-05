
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
import { getLevel, Level, INITIAL_LEVEL_COUNT } from '@/lib/levels';
import { BlockPiece } from '@/components/game/BlockPiece';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Trophy, 
  RefreshCw, 
  Loader2, 
  Hammer,
  Bomb,
  Zap,
  Blocks,
  LayoutGrid,
  Gamepad2,
  Lock,
  ChevronLeft,
  Coins,
  Gift,
  ArrowRight,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type GameMode = 'unlimited' | 'level';
type View = 'menu' | 'playing' | 'level-select';

export default function PuzzlifyBlocks() {
  const [view, setView] = useState<View>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('unlimited');
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [showLevelIntro, setShowLevelIntro] = useState(false);

  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [availableShapes, setAvailableShapes] = useState<(Shape | null)[]>([null, null, null]);
  const [score, setScore] = useState(0);
  const [linesCleared, setLinesCleared] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(0); 
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  
  const [coins, setCoins] = useState(0);
  const [powerups, setPowerups] = useState({
    hammer: 3,
    bomb: 1,
    shuffle: 2
  });
  const [lastScoreMilestone, setLastScoreMilestone] = useState(0);
  const [isShopOpen, setIsShopOpen] = useState(false);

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

    const savedCoins = localStorage.getItem('puzzlify-coins');
    if (savedCoins) setCoins(parseInt(savedCoins));

    const savedPowerups = localStorage.getItem('puzzlify-powerups');
    if (savedPowerups) {
      setPowerups(JSON.parse(savedPowerups));
    } else {
      setPowerups({ hammer: 3, bomb: 1, shuffle: 2 });
    }
  }, []);

  useEffect(() => {
    if (hasHydrated) {
      localStorage.setItem('puzzlify-coins', coins.toString());
      localStorage.setItem('puzzlify-powerups', JSON.stringify(powerups));
    }
  }, [coins, powerups, hasHydrated]);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('puzzlify-highscore', score.toString());
    }
  }, [score, highScore]);

  useEffect(() => {
    if (showCombo > 0) {
      const timer = setTimeout(() => {
        setShowCombo(0);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showCombo]);

  useEffect(() => {
    if (gameMode === 'unlimited' && score >= lastScoreMilestone + 1000) {
      const milestoneCount = Math.floor((score - lastScoreMilestone) / 1000);
      if (milestoneCount > 0) {
        setCoins(prev => prev + (milestoneCount * 5));
        setLastScoreMilestone(score);
        toast({
          title: "Score Milestone!",
          description: `You earned ${milestoneCount * 5} coins!`,
        });
      }
    }
  }, [score, gameMode, lastScoreMilestone]);

  const buyPowerup = (type: 'hammer' | 'bomb' | 'shuffle', price: number) => {
    if (coins < price) {
      toast({
        variant: "destructive",
        title: "Insufficient Coins",
        description: `Need ${price - coins} more!`,
      });
      return;
    }
    setCoins(prev => prev - price);
    setPowerups(prev => ({ ...prev, [type]: prev[type] + 1 }));
    toast({
      title: "Supply Purchased!",
      description: `Added 1 ${type}.`,
    });
  };

  const getRemainingBlocks = useCallback((currentGrid: Grid) => {
    return currentGrid.flat().filter(cell => cell !== null).length;
  }, []);

  const checkLevelProgress = useCallback((newScore: number, newLines: number, newGrid: Grid) => {
    if (gameMode !== 'level' || !currentLevel) return;

    const obj = currentLevel.objective;
    let complete = false;

    if (obj.type === 'score' && newScore >= obj.target) complete = true;
    if (obj.type === 'lines' && newLines >= obj.target) complete = true;
    if (obj.type === 'clear_grid' && getRemainingBlocks(newGrid) === 0) complete = true;

    if (complete && !isLevelComplete) {
      setIsLevelComplete(true);
      const lvlId = currentLevel.id;
      
      if (lvlId % 10 === 0) setCoins(prev => prev + 100);
      if (lvlId % 25 === 0) {
        setPowerups(prev => ({
          ...prev,
          hammer: prev.hammer + 1,
          shuffle: prev.shuffle + 1
        }));
      }

      const nextUnlocked = currentLevel.id + 1;
      if (nextUnlocked > unlockedLevel) {
        setUnlockedLevel(nextUnlocked);
        localStorage.setItem('puzzlify-unlocked', nextUnlocked.toString());
      }
    }
  }, [gameMode, currentLevel, unlockedLevel, getRemainingBlocks, isLevelComplete]);

  const startUnlimited = () => {
    setGameMode('unlimited');
    setView('playing');
    setCurrentLevel(null); 
    resetGameState();
    setLastScoreMilestone(0);
    setShowLevelIntro(false);
  };

  const startLevel = (lvl: Level) => {
    setCurrentLevel(lvl);
    setGameMode('level');
    setView('playing');
    resetGameState(lvl);
    setShowLevelIntro(true);
  };

  const resetGameState = (lvl?: Level) => {
    // FIXED RETRY BUG: Ensure grid is empty for unlimited mode retry
    const initialGrid = (gameMode === 'unlimited' && !lvl) 
      ? createEmptyGrid() 
      : (lvl?.startingGrid ? lvl.startingGrid.map(row => [...row]) : createEmptyGrid());
    
    setGrid(initialGrid);
    setAvailableShapes(getRandomShapes());
    setScore(0);
    setLinesCleared(0);
    setCombo(0);
    setShowCombo(0);
    setIsGameOver(false);
    setIsLevelComplete(false);
    setActivePowerup(null);
  };

  const refreshPiecesIfNeeded = useCallback((newShapes: (Shape | null)[], currentGrid: Grid) => {
    const activeShapes = newShapes.filter(s => s !== null);
    if (activeShapes.length === 0) {
      const fresh = getRandomShapes();
      setAvailableShapes(fresh);
      if (!fresh.some(s => checkValidMoves(currentGrid, [s]))) setIsGameOver(true);
    } else {
      setAvailableShapes(newShapes);
      if (!newShapes.some(s => s ? checkValidMoves(currentGrid, [s]) : false)) {
        if (activeShapes.length > 0) setIsGameOver(true);
      }
    }
  }, []);

  const handlePointerDown = (index: number, e: React.PointerEvent) => {
    if (availableShapes[index] && !showLevelIntro) {
      const rect = e.currentTarget.getBoundingClientRect();
      // Added vertical offset (80px) so the piece is clearly visible above the finger/cursor
      setDragOffset({
        x: (e.clientX - rect.left) * 1.5,
        y: (e.clientY - rect.top) * 1.5 + 80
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
      const cellSize = (rect.width - 20) / 8;
      const relativeX = e.clientX - rect.left - 10;
      const relativeY = e.clientY - rect.top - 10;

      // Detection logic accounts for the increased drag offset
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
            const linePoints = (multiplier * multiplier * 100) + (combo * 50);
            
            const finalScore = score + points + linePoints;
            const finalLines = linesCleared + multiplier;
            
            setScore(finalScore);
            setLinesCleared(finalLines);
            
            const newCombo = combo + 1;
            setCombo(newCombo);
            if (newCombo > 1) setShowCombo(newCombo);
            
            checkLevelProgress(finalScore, finalLines, clearedGrid);
            const nextShapes = [...availableShapes];
            nextShapes[draggedShapeIndex] = null;
            refreshPiecesIfNeeded(nextShapes, clearedGrid);
          }, 300);
        } else {
          setGrid(nextGrid);
          const finalScore = score + points;
          setScore(finalScore);
          setCombo(0);
          setShowCombo(0);
          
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
  }, [draggedShapeIndex, availableShapes, hoverCell, grid, score, linesCleared, combo, refreshPiecesIfNeeded, checkLevelProgress]);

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

  const previewCompletedLines = useMemo(() => {
    if (draggedShapeIndex === null || !hoverCell) return { rows: [], cols: [] };
    const shape = availableShapes[draggedShapeIndex];
    if (!shape) return { rows: [], cols: [] };

    if (canPlaceShape(grid, shape, hoverCell.r, hoverCell.c)) {
      const tempGrid = placeShape(grid, shape, hoverCell.r, hoverCell.c);
      return findCompletedLines(tempGrid);
    }
    return { rows: [], cols: [] };
  }, [grid, draggedShapeIndex, availableShapes, hoverCell]);

  const useShuffle = () => {
    if (powerups.shuffle <= 0) {
      setIsShopOpen(true);
      return;
    }
    setAvailableShapes(getRandomShapes());
    setPowerups(prev => ({ ...prev, shuffle: prev.shuffle - 1 }));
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

  const ShopUI = useMemo(() => (
    <Dialog open={isShopOpen} onOpenChange={setIsShopOpen}>
      <DialogContent className="bg-background/95 backdrop-blur-3xl border-white/10 rounded-[2.5rem] p-8 sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="text-4xl font-black italic text-center uppercase tracking-tighter mb-4">
            SUPPLY <span className="text-primary">SHOP</span>
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between bg-white/5 p-6 rounded-3xl border border-white/5">
             <div className="flex items-center gap-4">
                <div className="bg-primary/20 p-3 rounded-2xl"><Hammer className="w-8 h-8 text-primary" /></div>
                <div>
                  <h4 className="font-bold text-white uppercase text-sm">Hammer</h4>
                  <p className="text-[10px] text-muted-foreground">Clear 1 Unit</p>
                </div>
             </div>
             <Button onClick={() => buyPowerup('hammer', 100)} className="bg-white/10 hover:bg-white/20 rounded-2xl px-6 gap-2 border border-white/10">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span className="font-black">100</span>
             </Button>
          </div>

          <div className="flex items-center justify-between bg-white/5 p-6 rounded-3xl border border-white/5">
             <div className="flex items-center gap-4">
                <div className="bg-yellow-500/20 p-3 rounded-2xl"><Zap className="w-8 h-8 text-yellow-500" /></div>
                <div>
                  <h4 className="font-bold text-white uppercase text-sm">Shuffle</h4>
                  <p className="text-[10px] text-muted-foreground">New Pieces</p>
                </div>
             </div>
             <Button onClick={() => buyPowerup('shuffle', 150)} className="bg-white/10 hover:bg-white/20 rounded-2xl px-6 gap-2 border border-white/10">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span className="font-black">150</span>
             </Button>
          </div>

          <div className="flex items-center justify-between bg-white/5 p-6 rounded-3xl border border-white/5">
             <div className="flex items-center gap-4">
                <div className="bg-accent/20 p-3 rounded-2xl"><Bomb className="w-8 h-8 text-accent" /></div>
                <div>
                  <h4 className="font-bold text-white uppercase text-sm">Bomb</h4>
                  <p className="text-[10px] text-muted-foreground">Clear 3x3 Area</p>
                </div>
             </div>
             <Button onClick={() => buyPowerup('bomb', 250)} className="bg-white/10 hover:bg-white/20 rounded-2xl px-6 gap-2 border border-white/10">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span className="font-black">250</span>
             </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  ), [isShopOpen]);

  const RewardTicker = useMemo(() => {
    const nextScoreTarget = (Math.floor(score / 1000) + 1) * 1000;
    const nextCoinLevel = (Math.floor((unlockedLevel - 1) / 10) + 1) * 10;
    const nextSpecialLevel = (Math.floor((unlockedLevel - 1) / 25) + 1) * 25;
    
    return (
      <div className="w-full max-w-[400px] flex flex-col gap-2 p-4 rounded-[2rem] bg-white/[0.03] border border-white/5 shadow-inner overflow-hidden">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-3 h-3 text-yellow-500" />
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Next Bounties</span>
        </div>
        
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary/10 rounded-xl">
               <Gamepad2 className="w-4 h-4 text-primary" />
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-white italic">Score Reward</span>
               <span className="text-[9px] font-bold text-muted-foreground uppercase">At {nextScoreTarget} pts</span>
             </div>
          </div>
          <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
            <Coins className="w-3 h-3 text-yellow-500" />
            <span className="text-[10px] font-black text-primary">+5</span>
          </div>
        </div>

        <div className="h-px bg-white/5 w-full my-1" />

        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-secondary/10 rounded-xl">
               <LayoutGrid className="w-4 h-4 text-secondary" />
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-white italic">Level Bounty</span>
               <span className="text-[9px] font-bold text-muted-foreground uppercase">At Level {nextCoinLevel}</span>
             </div>
          </div>
          <div className="flex items-center gap-2 bg-secondary/10 px-3 py-1.5 rounded-full border border-secondary/20">
            <Coins className="w-3 h-3 text-yellow-500" />
            <span className="text-[10px] font-black text-secondary">+100</span>
          </div>
        </div>

        <div className="h-px bg-white/5 w-full my-1" />

        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-accent/10 rounded-xl">
               <Gift className="w-4 h-4 text-accent" />
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] font-black text-white italic">Supply Drop</span>
               <span className="text-[9px] font-bold text-muted-foreground uppercase">At Level {nextSpecialLevel}</span>
             </div>
          </div>
          <div className="flex items-center gap-2 bg-accent/10 px-3 py-1.5 rounded-full border border-accent/20">
            <Hammer className="w-3 h-3 text-accent" />
            <span className="text-[10px] font-black text-accent">+1 Drop</span>
          </div>
        </div>
      </div>
    );
  }, [score, unlockedLevel]);

  if (!hasHydrated) return <div className="flex items-center justify-center min-h-screen bg-background"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (view === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6 space-y-8 overflow-y-auto">
        <div className="flex items-center gap-4 absolute top-8 right-8">
           <Button onClick={() => setIsShopOpen(true)} className="bg-white/5 hover:bg-white/10 rounded-2xl h-12 w-12 p-0 border border-white/5">
             <ShoppingBag className="w-6 h-6 text-primary" />
           </Button>
           <div className="flex items-center gap-2 bg-white/5 px-4 py-2 h-12 rounded-2xl border border-white/5">
              <Coins className="w-5 h-5 text-yellow-500" />
              <span className="font-headline text-lg font-black">{coins}</span>
           </div>
        </div>

        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <div className="relative bg-gradient-to-br from-primary to-secondary p-6 rounded-[2rem] shadow-[0_0_50px_rgba(59,130,246,0.3)]">
              <Blocks className="w-20 h-20 text-white" />
            </div>
          </div>
          <h1 className="font-headline text-5xl font-black tracking-tighter text-white uppercase text-center">
            PUZZLIFY <span className="text-primary italic">BLOCKS</span>
          </h1>
          <p className="text-muted-foreground text-sm font-medium tracking-widest uppercase">Simulation Interface</p>
        </div>

        {RewardTicker}

        <div className="grid grid-cols-1 gap-6 w-full max-w-[400px]">
          <Button 
            className="h-28 rounded-[2rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:scale-[1.02] transition-all flex items-center justify-start px-8 gap-6 group"
            onClick={startUnlimited}
          >
            <div className="bg-primary/10 p-5 rounded-2xl group-hover:bg-primary/20 transition-colors">
              <Gamepad2 className="w-10 h-10 text-primary" />
            </div>
            <div className="text-left">
              <h3 className="text-2xl font-bold text-white">Unlimited</h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">High-score protocol</p>
            </div>
          </Button>

          <Button 
            className="h-28 rounded-[2rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:scale-[1.02] transition-all flex items-center justify-start px-8 gap-6 group"
            onClick={() => setView('level-select')}
          >
            <div className="bg-secondary/10 p-5 rounded-2xl group-hover:bg-secondary/20 transition-colors">
              <LayoutGrid className="w-10 h-10 text-secondary" />
            </div>
            <div className="text-left">
              <h3 className="text-2xl font-bold text-white">Adventure</h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Infinite progression</p>
            </div>
          </Button>
        </div>

        <div className="flex items-center gap-8 opacity-40 mt-4">
           <div className="flex items-center gap-2"><Trophy className="w-4 h-4" /><span className="text-xs font-bold">{highScore}</span></div>
           <div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4" /><span className="text-xs font-bold">{unlockedLevel - 1} Clear</span></div>
        </div>
        {ShopUI}
      </div>
    );
  }

  if (view === 'level-select') {
    const displayLevels = Array.from({ length: Math.max(INITIAL_LEVEL_COUNT, unlockedLevel + 10) }, (_, i) => getLevel(i + 1));
    
    return (
      <div className="flex flex-col min-h-screen bg-background p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" onClick={() => setView('menu')} className="rounded-full bg-white/5 h-12 w-12 hover:bg-white/10">
               <ChevronLeft className="w-6 h-6" />
             </Button>
             <h2 className="text-3xl font-black italic tracking-tighter uppercase">Protocols</h2>
          </div>
          <div className="flex items-center gap-4">
             <Button onClick={() => setIsShopOpen(true)} className="bg-white/5 hover:bg-white/10 rounded-2xl h-10 w-10 p-0 border border-white/5">
                <ShoppingBag className="w-5 h-5 text-primary" />
             </Button>
             <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span className="font-headline text-md font-black">{coins}</span>
             </div>
          </div>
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
                  "h-40 rounded-[2rem] flex flex-col items-center justify-center gap-2 relative overflow-hidden transition-all duration-300 border",
                  isLocked ? "bg-white/[0.02] border-white/5 opacity-50 grayscale" : "bg-white/[0.05] border-white/10 hover:bg-white/[0.1] hover:scale-105 shadow-xl"
                )}
              >
                {isLocked ? (
                  <Lock className="w-8 h-8 text-muted-foreground opacity-20" />
                ) : (
                  <>
                    <span className="text-4xl font-black italic tracking-tighter opacity-10 absolute -right-2 -bottom-4">{lvl.id}</span>
                    <h4 className="text-[10px] font-black tracking-widest uppercase opacity-40">Level</h4>
                    <span className="text-5xl font-black italic text-white">{lvl.id}</span>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase text-center px-4 leading-tight">{lvl.title}</p>
                  </>
                )}
              </Button>
            );
          })}
        </div>
        {ShopUI}
      </div>
    );
  }

  const blocksRemaining = currentLevel?.objective.type === 'clear_grid' ? getRemainingBlocks(grid) : 0;

  return (
    <div className={cn(
      "flex flex-col items-center min-h-screen bg-background text-foreground font-body overflow-hidden select-none touch-none",
      isShaking && "shake"
    )}>
      
      <div className="w-full max-w-[420px] mb-4 glass-panel p-4 rounded-3xl mt-4 mx-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setView(gameMode === 'level' ? 'level-select' : 'menu')} className="rounded-xl bg-white/5">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex flex-col">
              <h1 className="font-headline text-lg font-black text-white leading-none uppercase">
                {gameMode === 'unlimited' ? 'UNLIMITED' : `LEVEL ${currentLevel?.id}`}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Coins className="w-3 h-3 text-yellow-500" />
                <span className="text-[10px] font-black text-white">{coins}</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-[9px] text-muted-foreground uppercase font-black">Score</p>
            <p className="font-headline text-xl font-black text-white">{score.toLocaleString()}</p>
          </div>
        </div>

        {gameMode === 'level' && currentLevel && (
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
                 `${blocksRemaining} Units Left`}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <div 
          ref={gridRef}
          className="grid grid-cols-8 grid-rows-8 gap-1 p-2 glass-panel rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden"
          style={{ width: 'min(90vw, 400px)', height: 'min(90vw, 400px)' }}
        >
          {grid.map((row, r) => row.map((cell, c) => {
            const isClearing = clearingLines.rows.includes(r) || clearingLines.cols.includes(c);
            const isPreviewing = previewCompletedLines.rows.includes(r) || previewCompletedLines.cols.includes(c);
            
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
                  "grid-cell relative cursor-pointer", 
                  isClearing && "animate-line-burst z-20",
                  isPreviewing && !isClearing && "line-preview-highlight",
                  activePowerup && "hover:bg-white/10"
                )}
              >
                {cell !== null && !isClearing && <div className="block-unit primary animate-in fade-in zoom-in duration-300" />}
                {ghostType === 'valid' && <div className="block-ghost-valid absolute inset-[1px] z-10" />}
                {ghostType === 'invalid' && <div className="block-ghost-invalid absolute inset-[1px] z-10" />}
              </div>
            );
          }))}
        </div>
        {showCombo > 1 && (
          <div className="absolute -right-8 top-1/4 animate-combo pointer-events-none z-[100]">
            <div className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-xl font-black shadow-2xl border-2 border-white/40 italic">COMBO x{showCombo}</div>
          </div>
        )}
      </div>

      <div className="w-full max-w-[420px] mt-6 space-y-4 px-4 pb-8">
        <div className="flex justify-around items-center px-4 py-2 glass-panel rounded-2xl border border-white/5">
           <Button 
            variant="ghost" className={cn("flex flex-col h-14 w-14 gap-1 rounded-xl transition-all", activePowerup === 'hammer' && "bg-primary text-white scale-110 shadow-[0_0_20px_rgba(59,130,246,0.5)]")}
            onClick={() => {
              if (powerups.hammer <= 0) setIsShopOpen(true);
              else setActivePowerup(activePowerup === 'hammer' ? null : 'hammer');
            }}
           >
             <Hammer className="w-5 h-5" /><span className="text-[8px] font-black">{powerups.hammer}</span>
           </Button>
           <Button 
            variant="ghost" className={cn("flex flex-col h-14 w-14 gap-1 rounded-xl transition-all", activePowerup === 'bomb' && "bg-accent text-white scale-110 shadow-[0_0_20px_rgba(244,63,94,0.5)]")}
            onClick={() => {
              if (powerups.bomb <= 0) setIsShopOpen(true);
              else setActivePowerup(activePowerup === 'bomb' ? null : 'bomb');
            }}
           >
             <Bomb className="w-5 h-5" /><span className="text-[8px] font-black">{powerups.bomb}</span>
           </Button>
           <Button variant="ghost" className="flex flex-col h-14 w-14 gap-1 rounded-xl" onClick={useShuffle}>
             <Zap className={cn("w-5 h-5", powerups.shuffle > 0 ? "text-yellow-400" : "text-muted-foreground")} />
             <span className="text-[8px] font-black">{powerups.shuffle}</span>
           </Button>
           <Button variant="ghost" className="flex flex-col h-14 w-14 gap-1 rounded-xl" onClick={() => setIsShopOpen(true)}>
              <ShoppingBag className="w-5 h-5 text-primary" />
              <span className="text-[8px] font-black uppercase">Shop</span>
           </Button>
           <Button variant="ghost" className="flex flex-col h-14 w-14 gap-1 rounded-xl" onClick={() => resetGameState(currentLevel || undefined)}>
             <RefreshCw className="w-5 h-5 opacity-40" />
           </Button>
        </div>

        <div className="flex justify-around items-center h-[160px] glass-panel rounded-[2rem] border border-white/5 p-4 overflow-hidden relative">
          {availableShapes.map((shape, i) => (
            <div key={i} className="flex items-center justify-center w-1/3 min-h-[120px] relative">
              {shape ? (
                <div 
                  className={cn("transition-all duration-200 transform-gpu", draggedShapeIndex === i ? "opacity-0 pointer-events-none" : "opacity-100 hover:scale-105 active:scale-95 cursor-grab")}
                  onPointerDown={(e) => handlePointerDown(i, e)}
                >
                  <BlockPiece shape={shape} index={i} />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center animate-pulse"><div className="w-2 h-2 rounded-full bg-primary/20" /></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {draggedShapeIndex !== null && availableShapes[draggedShapeIndex] && (
        <div 
          className="fixed pointer-events-none z-[999] opacity-95 scale-110"
          style={{ 
            transform: `translate3d(${dragPosition.x - dragOffset.x}px, ${dragPosition.y - dragOffset.y}px, 0)`, 
            left: 0, 
            top: 0, 
            willChange: 'transform' 
          }}
        >
          <BlockPiece shape={availableShapes[draggedShapeIndex]!} index={-1} isDragging />
        </div>
      )}

      {showLevelIntro && currentLevel && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.05] glass-panel text-center space-y-8 rounded-[2.5rem] shadow-2xl">
              <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase leading-none">
                LEVEL {currentLevel.id}
                <br/>
                <span className="text-primary">{currentLevel.title}</span>
              </h2>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                 <p className="text-sm font-bold text-white mb-2 uppercase tracking-widest opacity-60">Objective</p>
                 <p className="text-xl font-black text-secondary">
                    {currentLevel.objective.type === 'score' ? `Reach ${currentLevel.objective.target} pts` : 
                     currentLevel.objective.type === 'lines' ? `Clear ${currentLevel.objective.target} lines` : 
                     'DECONSTRUCT ALL BLOCKS'}
                 </p>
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
           <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.02] glass-panel text-center space-y-8 rounded-[2.5rem]">
              <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase">PROTOCOL FULFILLED</h2>
              <Button 
                className="w-full h-16 bg-secondary text-secondary-foreground text-xl font-black italic rounded-3xl shadow-2xl flex items-center justify-center gap-3" 
                onClick={() => {
                  if (currentLevel) {
                    const nextLvl = getLevel(currentLevel.id + 1);
                    startLevel(nextLvl);
                  }
                }}
              >
                NEXT MISSION <ArrowRight className="w-6 h-6" />
              </Button>
           </Card>
        </div>
      )}

      {isGameOver && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-in fade-in duration-700">
          <Card className="max-w-[400px] w-full p-10 border-white/5 bg-white/[0.02] glass-panel text-center space-y-10 rounded-[2.5rem]">
            <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase">Game Over</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-6 rounded-[2rem]"><p className="text-[10px] uppercase font-black text-muted-foreground">Score</p><p className="font-headline text-3xl font-black text-secondary">{score}</p></div>
              <div className="bg-white/5 p-6 rounded-[2rem]"><p className="text-[10px] uppercase font-black text-muted-foreground">Best</p><p className="font-headline text-3xl font-black text-primary">{highScore}</p></div>
            </div>
            <Button className="w-full h-20 bg-primary text-primary-foreground text-xl font-black italic rounded-3xl shadow-2xl uppercase" onClick={() => resetGameState(currentLevel || undefined)}>Retry</Button>
          </Card>
        </div>
      )}
      {ShopUI}
    </div>
  );
}
