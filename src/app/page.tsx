
"use client";

import { App } from "@capacitor/app";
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
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Gift,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  playButtonSound,
  playLevelCompleteSound,
  playGameOverSound,
  playLineClearSound,
  playDoubleLineSound,
  playTripleLineSound,
  setSoundEnabled as setGlobalSoundEnabled,
} from "@/components/audio/SoundManager";

import SettingsDialog from "@/components/ui/SettingsDialog";
import { useAudioSettings } from "@/components/audio/AudioContext";

type GameMode = 'unlimited' | 'level';
type View = 'menu' | 'playing' | 'level-select';

const DAILY_REWARDS = [
  { day: 1, coins: 5 },
  { day: 2, coins: 10 },
  { day: 3, coins: 20 },
  { day: 4, coins: 40 },
  { day: 5, coins: 80 },
  { day: 6, coins: 80, powerups: { hammer: 1, shuffle: 1 } },
  { day: 7, coins: 100, powerups: { hammer: 1, bomb: 1, shuffle: 1 } },
];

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

  // Daily Rewards State
  const [claimCount, setClaimCount] = useState(0);
  const [lastClaimTime, setLastClaimTime] = useState(0);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [isDailyRewardsOpen, setIsDailyRewardsOpen] = useState(false);

  const [lastScoreMilestone, setLastScoreMilestone] = useState(0);
  const [isShopOpen, setIsShopOpen] = useState(false);

  const [activePowerup, setActivePowerup] = useState<'hammer' | 'bomb' | null>(null);

  const [draggedShapeIndex, setDraggedShapeIndex] = useState<number | null>(null);
  const [placedBlocks, setPlacedBlocks] = useState<string[]>([]);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [hoverCell, setHoverCell] = useState<{ r: number, c: number } | null>(null);
  const [clearingLines, setClearingLines] = useState<{ rows: number[], cols: number[] }>({ rows: [], cols: [] });
  const [hasHydrated, setHasHydrated] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const {
  musicEnabled,
  setMusicEnabled,

  soundEnabled,
  setSoundEnabled,

  vibrationEnabled,
  setVibrationEnabled,
} = useAudioSettings();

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
    }

    const savedClaimCount = localStorage.getItem('puzzlify-claim-count');
    if (savedClaimCount) setClaimCount(parseInt(savedClaimCount));

    const savedLastClaim = localStorage.getItem('puzzlify-last-claim');
    if (savedLastClaim) setLastClaimTime(parseInt(savedLastClaim));

    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (hasHydrated) {
      localStorage.setItem('puzzlify-coins', coins.toString());
      localStorage.setItem('puzzlify-powerups', JSON.stringify(powerups));
      localStorage.setItem('puzzlify-claim-count', claimCount.toString());
      localStorage.setItem('puzzlify-last-claim', lastClaimTime.toString());
    }
  }, [coins, powerups, claimCount, lastClaimTime, hasHydrated]);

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
  if (isLevelComplete) {
    playLevelCompleteSound();
  }
}, [isLevelComplete]);

useEffect(() => {
  setGlobalSoundEnabled(soundEnabled);
}, [soundEnabled]);

useEffect(() => {
  if (isGameOver) {
    playGameOverSound();
  }
}, [isGameOver]);

  useEffect(() => {
    if (gameMode === 'unlimited' && score >= lastScoreMilestone + 1000) {
      const milestoneCount = Math.floor((score - lastScoreMilestone) / 1000);
      if (milestoneCount > 0) {
        setCoins(prev => prev + (milestoneCount * 5));
        setLastScoreMilestone(prev => prev + (milestoneCount * 1000));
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

  const handleClaimDaily = (dayIndex: number) => {
    if (dayIndex !== claimCount) return;
    
    const now = Date.now();
    const msInDay = 24 * 60 * 60 * 1000;
    
    if (lastClaimTime !== 0 && now - lastClaimTime < msInDay) {
      const remainingMs = msInDay - (now - lastClaimTime);
      const hours = Math.floor(remainingMs / (1000 * 60 * 60));
      const mins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
      toast({
        title: "Protocol Locked",
        description: `Next claim available in ${hours}h ${mins}m.`,
      });
      return;
    }

    const reward = DAILY_REWARDS[dayIndex];
    setCoins(prev => prev + reward.coins);
    if (reward.powerups) {
      setPowerups(prev => ({
        ...prev,
        hammer: prev.hammer + (reward.powerups?.hammer || 0),
        bomb: prev.bomb + (reward.powerups?.bomb || 0),
        shuffle: prev.shuffle + (reward.powerups?.shuffle || 0),
      }));
    }

    setClaimCount(prev => prev + 1);
    setLastClaimTime(now);
    
    toast({
      title: "Rewards Claimed!",
      description: `Day ${reward.day} bonus initialized.`,
    });
  };

  const checkLevelProgress = useCallback((newScore: number, newLines: number) => {
    if (gameMode !== 'level' || !currentLevel) return;

    const obj = currentLevel.objective;
    let complete = false;

    if (obj.type === 'score' && newScore >= obj.target) complete = true;
    if (obj.type === 'lines' && newLines >= obj.target) complete = true;

    if (complete && !isLevelComplete) {
      setIsLevelComplete(true);
      const finishedLvlId = currentLevel.id;
      
      // Level Milestones
      if (finishedLvlId % 10 === 0) {
        setCoins(prev => prev + 100);
        toast({ title: "Level Bounty!", description: "Earned 100 coins!" });
      }

      if (finishedLvlId % 25 === 0) {
        setPowerups(prev => ({
          ...prev,
          hammer: prev.hammer + 1,
          shuffle: prev.shuffle + 1
        }));
        toast({ title: "Supply Protocol!", description: "Earned a Supply Kit!" });
      }

      const nextUnlocked = finishedLvlId + 1;
      if (nextUnlocked > unlockedLevel) {
        setUnlockedLevel(nextUnlocked);
        localStorage.setItem('puzzlify-unlocked', nextUnlocked.toString());
      }
    }
  }, [gameMode, currentLevel, unlockedLevel, isLevelComplete]);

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
    resetGameState(); 
    setShowLevelIntro(true);
  };

  const resetGameState = () => {
  const newGrid = createEmptyGrid();

    setGrid(newGrid);
    setAvailableShapes(getRandomShapes(newGrid));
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
      const fresh = getRandomShapes(currentGrid);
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
      setDragOffset({
        x: (e.clientX - rect.left) * 2.0, 
        y: (e.clientY - rect.top) * 2.0 + 120 
      });
      setDraggedShapeIndex(index);
      setDragPosition({ x: e.clientX, y: e.clientY });
      if (gridRef.current) gridRectRef.current = gridRef.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (draggedShapeIndex === null) return;
    
    const clampedX = Math.max(0, Math.min(e.clientX, window.innerWidth));
    const clampedY = Math.max(0, Math.min(e.clientY, window.innerHeight));
    setDragPosition({ x: clampedX, y: clampedY });

    const rect = gridRectRef.current;
    if (rect) {
      const actualCellSize = (rect.width - 16) / 8;
      const relativeX = clampedX - rect.left - 8;
      const relativeY = clampedY - rect.top - 8;
      const r = Math.round((relativeY - dragOffset.y) / actualCellSize);
      const c = Math.round((relativeX - dragOffset.x) / actualCellSize);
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

        const placedIds = shape.blocks.map(
  ([dr, dc]) => `${r + dr}-${c + dc}`
);

setPlacedBlocks(placedIds);

setTimeout(() => {
  setPlacedBlocks([]);
}, 180);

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
            if (multiplier === 1) {
              playLineClearSound();
            } else if (multiplier === 2) {
              playDoubleLineSound();
            } else if (multiplier >= 3) {
              playTripleLineSound();
            }
            const linePoints = (multiplier * multiplier * 100) + (combo * 50);
            const finalScore = score + points + linePoints;
            const finalLines = linesCleared + multiplier;
            setScore(finalScore);
            setLinesCleared(finalLines);
            const newCombo = combo + 1;
            setCombo(newCombo);
            if (newCombo > 1) setShowCombo(newCombo);
            checkLevelProgress(finalScore, finalLines);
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
          checkLevelProgress(finalScore, linesCleared);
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
  const handlePopState = () => {

    if (isSettingsOpen) {
      setIsSettingsOpen(false);
      window.history.pushState(null, "", window.location.href);
      return;
    } 

    if (view === "playing") {
      setView(gameMode === "level" ? "level-select" : "menu");
      window.history.pushState(null, "", window.location.href);
      return;
    }

    if (view === "level-select") {
      setView("menu");
      window.history.pushState(null, "", window.location.href);
      return;
    }
  };

  window.history.pushState(null, "", window.location.href);
  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, [view, gameMode, isSettingsOpen]);

  useEffect(() => {
  const listener = App.addListener("backButton", ({ canGoBack }) => {
    if (isSettingsOpen) {
      setIsSettingsOpen(false);
      return;
    }

    if (view === "playing") {
      setView(gameMode === "level" ? "level-select" : "menu");
      return;
    }

    if (view === "level-select") {
      setView("menu");
      return;
    }

    if (view === "menu") {
      App.exitApp();
    }
  });

  return () => {
    listener.then(l => l.remove());
  };
}, [view, gameMode, isSettingsOpen]);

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
    setAvailableShapes(getRandomShapes(grid));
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
    checkLevelProgress(score, linesCleared);
  };

  const ShopUI = useMemo(() => (
    <Dialog open={isShopOpen} onOpenChange={setIsShopOpen}>
      <DialogContent className="bg-background/95 backdrop-blur-3xl border-white/10 rounded-[2rem] p-6 sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-3xl font-black italic text-center uppercase tracking-tighter mb-4">
            SUPPLY <span className="text-primary">SHOP</span>
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
             <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-xl"><Hammer className="w-6 h-6 text-primary" /></div>
                <div>
                  <h4 className="font-bold text-white uppercase text-xs">Hammer</h4>
                  <p className="text-[9px] text-muted-foreground">Clear 1 Unit</p>
                </div>
             </div>
             <Button onClick={() => {playButtonSound(); buyPowerup('hammer', 100); }} className="bg-white/10 hover:bg-white/20 rounded-xl px-4 h-9 gap-2 border border-white/10">
                <Coins className="w-3 h-3 text-yellow-500" />
                <span className="font-black text-xs">100</span>
             </Button>
          </div>
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
             <div className="flex items-center gap-3">
                <div className="bg-yellow-500/20 p-2 rounded-xl"><Zap className="w-6 h-6 text-yellow-500" /></div>
                <div>
                  <h4 className="font-bold text-white uppercase text-xs">Shuffle</h4>
                  <p className="text-[9px] text-muted-foreground">New Pieces</p>
                </div>
             </div>
             <Button onClick={() => {playButtonSound(); buyPowerup('shuffle', 150); }} className="bg-white/10 hover:bg-white/20 rounded-xl px-4 h-9 gap-2 border border-white/10">
                <Coins className="w-3 h-3 text-yellow-500" />
                <span className="font-black text-xs">150</span>
             </Button>
          </div>
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
             <div className="flex items-center gap-3">
                <div className="bg-accent/20 p-2 rounded-xl"><Bomb className="w-6 h-6 text-accent" /></div>
                <div>
                  <h4 className="font-bold text-white uppercase text-xs">Bomb</h4>
                  <p className="text-[9px] text-muted-foreground">Clear 3x3 Area</p>
                </div>
             </div>
             <Button onClick={() => {playButtonSound(); buyPowerup('bomb', 250); }} className="bg-white/10 hover:bg-white/20 rounded-xl px-4 h-9 gap-2 border border-white/10">
                <Coins className="w-3 h-3 text-yellow-500" />
                <span className="font-black text-xs">250</span>
             </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  ), [isShopOpen]);

  const RewardTicker = useMemo(() => {
    const nextScoreTarget = (Math.floor(score / 1000) + 1) * 1000;
    const nextCoinLevel = (Math.floor((unlockedLevel - 1) / 10) + 1) * 10;
    const nextSupplyLevel = (Math.floor((unlockedLevel - 1) / 25) + 1) * 25;
    return (
      <div className="w-full max-w-[340px] flex flex-col gap-2 p-3 rounded-[1.5rem] bg-white/[0.03] border border-white/5 shadow-inner">
        <div className="flex items-center gap-2 mb-0.5">
          <Sparkles className="w-2.5 h-2.5 text-yellow-500" />
          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Next Bounties</span>
        </div>
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-primary/10 rounded-lg"><Gamepad2 className="w-3 h-3 text-primary" /></div>
             <div className="flex flex-col">
               <span className="text-[9px] font-black text-white italic">Score Reward</span>
               <span className="text-[8px] font-bold text-muted-foreground uppercase">At {nextScoreTarget} pts</span>
             </div>
          </div>
          <div className="flex items-center gap-1.5 bg-primary/10 px-2 py-1 rounded-full border border-primary/20">
            <Coins className="w-2.5 h-2.5 text-yellow-500" />
            <span className="text-[9px] font-black text-primary">+5</span>
          </div>
        </div>
        <div className="h-px bg-white/5 w-full my-0.5" />
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-secondary/10 rounded-lg"><LayoutGrid className="w-3 h-3 text-secondary" /></div>
             <div className="flex flex-col">
               <span className="text-[9px] font-black text-white italic">Level Bounty</span>
               <span className="text-[8px] font-bold text-muted-foreground uppercase">At Level {nextCoinLevel}</span>
             </div>
          </div>
          <div className="flex items-center gap-1.5 bg-secondary/10 px-2 py-1 rounded-full border border-secondary/20">
            <Coins className="w-2.5 h-2.5 text-yellow-500" />
            <span className="text-[9px] font-black text-secondary">+100</span>
          </div>
        </div>
        <div className="h-px bg-white/5 w-full my-0.5" />
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-yellow-500/10 rounded-lg"><Hammer className="w-3 h-3 text-yellow-500" /></div>
             <div className="flex flex-col">
               <span className="text-[9px] font-black text-white italic">Supply Drop</span>
               <span className="text-[8px] font-bold text-muted-foreground uppercase">At Level {nextSupplyLevel}</span>
             </div>
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/20">
            <Zap className="w-2.5 h-2.5 text-yellow-500" />
            <span className="text-[9px] font-black text-yellow-500">+1 Kit</span>
          </div>
        </div>
      </div>
    );
  }, [score, unlockedLevel]);

  const DailyRewardsUI = useMemo(() => {
    const canClaim = lastClaimTime === 0 || (currentTime - lastClaimTime >= 24 * 60 * 60 * 1000);
    const isFinished = claimCount >= 7;

    return (
      <div className="w-full max-w-[340px]">
        <button 
          onClick={() => {playButtonSound(); setIsDailyRewardsOpen(true); }}
          className="w-full flex items-center justify-between p-4 rounded-[1.5rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all group"
        >
          <div className="flex items-center gap-3">
             <div className={cn("p-2 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors", canClaim && !isFinished && "animate-pulse")}>
                <Gift className="w-6 h-6 text-primary" />
             </div>
             <div className="text-left">
                <h3 className="text-sm font-black text-white uppercase italic">Daily Rewards</h3>
                <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">
                   {isFinished ? "Session Complete" : canClaim ? `Day ${claimCount + 1} Ready` : "Syncing Protocol..."}
                </p>
             </div>
          </div>
          <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
        </button>

        <Dialog open={isDailyRewardsOpen} onOpenChange={setIsDailyRewardsOpen}>
          <DialogContent className="bg-background/95 backdrop-blur-3xl border-white/10 rounded-[2rem] p-6 sm:max-w-[440px] max-h-[85vh] overflow-y-auto scrollbar-hide">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black italic text-center uppercase tracking-tighter mb-2">
                DAILY <span className="text-primary">REWARDS</span>
              </DialogTitle>
              <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest font-bold mb-4">Transmission Log</p>
            </DialogHeader>

            {isFinished ? (
              <div className="py-8 text-center space-y-4">
                <div className="flex justify-center"><CheckCircle2 className="w-16 h-16 text-primary animate-pulse" /></div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase italic">Protocol Fulfilled</h3>
                  <p className="text-sm text-muted-foreground uppercase font-medium mt-1 px-8 leading-tight">Awaiting next session synchronization. Return later for further instructions.</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {DAILY_REWARDS.map((reward, i) => {
                  const isClaimed = i < claimCount;
                  const isAvailable = i === claimCount && canClaim;
                  const isLocked = i > claimCount || (i === claimCount && !canClaim);

                  return (
                    <div 
                      key={i}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl border transition-all relative overflow-hidden",
                        isClaimed ? "bg-primary/5 border-primary/20 opacity-50" : 
                        isAvailable ? "bg-white/10 border-white/20 shadow-xl shadow-primary/5" : 
                        "bg-white/[0.02] border-white/5 opacity-40"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center justify-center min-w-[50px]">
                          <span className="text-[8px] font-black uppercase opacity-40">Day</span>
                          <span className="text-xl font-black italic">{reward.day}</span>
                        </div>
                        <div className="h-8 w-px bg-white/10" />
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <Coins className="w-4 h-4 text-yellow-500" />
                            <span className="text-md font-black italic">{reward.coins}</span>
                          </div>
                          {reward.powerups && (
                            <div className="flex gap-2 bg-white/5 px-2 py-1 rounded-lg">
                              {reward.powerups.hammer && <Hammer className="w-3 h-3 text-primary" />}
                              {reward.powerups.shuffle && <Zap className="w-3 h-3 text-yellow-400" />}
                              {reward.powerups.bomb && <Bomb className="w-3 h-3 text-accent" />}
                            </div>
                          )}
                        </div>
                      </div>

                      <Button
                        size="sm"
                        disabled={!isAvailable}
                        onClick={() => {playButtonSound(); handleClaimDaily(i); }}
                        className={cn(
                          "rounded-xl px-6 h-9 font-black italic uppercase text-[10px] transition-all",
                          isClaimed ? "bg-primary/20 text-primary border border-primary/30" :
                          isAvailable ? "bg-primary text-white hover:scale-105 active:scale-95 shadow-lg shadow-primary/20" :
                          "bg-white/5 text-muted-foreground border border-white/5"
                        )}
                      >
                        {isClaimed ? "Claimed" : isAvailable ? "Claim" : "Locked"}
                      </Button>
                    </div>
                  );
                })}
                {!canClaim && !isFinished && (
                  <div className="flex items-center justify-center gap-2 text-[9px] font-black text-primary uppercase bg-primary/5 py-4 rounded-2xl border border-primary/10 mt-2">
                     <Clock className="w-3 h-3" />
                     <span>Next Protocol Access Synced to 24H Cycle</span>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }, [claimCount, lastClaimTime, currentTime, isDailyRewardsOpen]);

  if (!hasHydrated) return <div className="flex items-center justify-center min-h-screen bg-background"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (view === 'menu') {
    return (
      <div className="flex flex-col items-center justify-start min-h-screen bg-background p-6 space-y-6 overflow-y-auto pb-12 pt-20 relative">
        <div className="flex items-center gap-3 fixed top-6 right-6 z-50">
          <Button
             onClick={() => {
               playButtonSound();
               setIsSettingsOpen(true);
             }}
             className="bg-white/5 backdrop-blur-xl hover:bg-white/10 rounded-xl h-10 w-10 p-0 border border-white/5"
           >
             <Settings className="w-5 h-5 text-primary" />
           </Button>
           <Button onClick={() => {playButtonSound(); setIsShopOpen(true); }} className="bg-white/5 backdrop-blur-xl hover:bg-white/10 rounded-xl h-10 w-10 p-0 border border-white/5">
             <ShoppingBag className="w-5 h-5 text-primary" />
           </Button>
           <div className="flex items-center gap-2 bg-white/5 backdrop-blur-xl px-3 py-1.5 h-10 rounded-xl border border-white/5">
              <Coins className="w-4 h-4 text-yellow-500" />
              <span className="font-headline text-md font-black">{coins}</span>
           </div>
        </div>

        <div className="text-center space-y-3 w-full">
          <div className="flex justify-center mb-4">
            <div className="relative bg-gradient-to-br from-primary to-secondary p-4 rounded-[1.5rem] shadow-[0_0_40px_rgba(59,130,246,0.3)]">
              <Blocks className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="font-headline text-4xl font-black tracking-tighter text-white uppercase text-center">
            PUZZLIFY <span className="text-primary italic">BLOCKS</span>
          </h1>
          <p className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">Classic Block Puzzle</p>
        </div>

        {RewardTicker}
        {DailyRewardsUI}

        <div className="grid grid-cols-1 gap-4 w-full max-w-[340px]">
          <Button 
            className="h-24 rounded-[1.5rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:scale-[1.02] transition-all flex items-center justify-start px-6 gap-5 group"
            onClick={() => {
              playButtonSound();
              startUnlimited();
            }}
          >
            <div className="bg-primary/10 p-4 rounded-xl group-hover:bg-primary/20 transition-colors"><Gamepad2 className="w-8 h-8 text-primary" /></div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">Unlimited</h3>
              <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black">High-score protocol</p>
            </div>
          </Button>
          <Button 
            className="h-24 rounded-[1.5rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:scale-[1.02] transition-all flex items-center justify-start px-6 gap-5 group"
            onClick={() => {
              playButtonSound();
              setView('level-select');
            }}
          >
            <div className="bg-secondary/10 p-4 rounded-xl group-hover:bg-secondary/20 transition-colors"><LayoutGrid className="w-8 h-8 text-secondary" /></div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">Adventure</h3>
              <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black">Infinite progression</p>
            </div>
          </Button>
        </div>
        <div className="flex items-center gap-6 opacity-40 mt-2">
           <div className="flex items-center gap-2"><Trophy className="w-3 h-3" /><span className="text-[10px] font-bold">{highScore}</span></div>
           <div className="flex items-center gap-2"><LayoutGrid className="w-3 h-3" /><span className="text-[10px] font-bold">{unlockedLevel - 1} Clear</span></div>
        </div>
        {ShopUI}
        <SettingsDialog
          open={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}

          musicEnabled={musicEnabled}
          setMusicEnabled={setMusicEnabled}

          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}

          vibrationEnabled={vibrationEnabled}
          setVibrationEnabled={setVibrationEnabled}
        />        
      </div>
    );
  }

  if (view === 'level-select') {
    const displayLevels = Array.from({ length: Math.max(INITIAL_LEVEL_COUNT, unlockedLevel + 6) }, (_, i) => getLevel(i + 1));
    return (
      <div className="flex flex-col min-h-screen bg-background p-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
             <Button variant="ghost" size="icon" 
             onClick={() => {
              playButtonSound();
              setView('menu');
             }} className="rounded-xl bg-white/5 h-10 w-10"><ChevronLeft className="w-5 h-5" /></Button>
             <h2 className="text-2xl font-black italic tracking-tighter uppercase">Protocols</h2>
          </div>
          <div className="flex items-center gap-3">
             <Button onClick={() => {playButtonSound(); setIsShopOpen(true); }} className="bg-white/5 hover:bg-white/10 rounded-xl h-9 w-9 p-0 border border-white/5"><ShoppingBag className="w-4 h-4 text-primary" /></Button>
             <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                <Coins className="w-3 h-3 text-yellow-500" /><span className="font-headline text-sm font-black">{coins}</span>
             </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-[500px] mx-auto overflow-y-auto pb-12 pr-2">
          {displayLevels.map((lvl) => {
            const isLocked = lvl.id > unlockedLevel;
            return (
              <Button
                key={lvl.id}
                disabled={isLocked}
                onClick={() => {
                 playButtonSound();
                 startLevel(lvl);
                }}
                className={cn(
                  "h-32 rounded-[1.5rem] flex flex-col items-center justify-center gap-1 relative overflow-hidden transition-all duration-300 border",
                  isLocked ? "bg-white/[0.02] border-white/5 opacity-50 grayscale" : "bg-white/[0.05] border-white/10 hover:bg-white/[0.1] hover:scale-105 shadow-lg"
                )}
              >
                {isLocked ? <Lock className="w-6 h-6 text-muted-foreground opacity-20" /> : (
                  <>
                    <span className="text-3xl font-black italic tracking-tighter opacity-10 absolute -right-2 -bottom-4">{lvl.id}</span>
                    <h4 className="text-[8px] font-black tracking-widest uppercase opacity-40">Level</h4>
                    <span className="text-4xl font-black italic text-white">{lvl.id}</span>
                    <p className="text-[8px] font-bold text-muted-foreground uppercase text-center px-2 leading-tight">{lvl.title}</p>
                  </>
                )}
              </Button>
            );
          })}
        </div>
        {ShopUI}

        <SettingsDialog
          open={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}
          musicEnabled={musicEnabled}
          setMusicEnabled={setMusicEnabled}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          vibrationEnabled={vibrationEnabled}
          setVibrationEnabled={setVibrationEnabled}
         />

      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center min-h-screen bg-background text-foreground font-body overflow-hidden select-none touch-none", isShaking && "shake")}>
      <div className="w-full max-w-[340px] mb-3 glass-panel p-3 rounded-2xl mt-3 mx-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" 
            onClick={() => {
             playButtonSound();
             setView(gameMode === 'level' ? 'level-select' : 'menu');
            }} className="rounded-lg bg-white/5 h-8 w-8"><ChevronLeft className="w-4 h-4" /></Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                playButtonSound();
                setIsSettingsOpen(true);
              }}
              className="rounded-lg bg-white/5 h-8 w-8"
            >
              <Settings className="w-4 h-4 text-primary" />
            </Button>            
            <div className="flex flex-col">
              <h1 className="font-headline text-sm font-black text-white leading-none uppercase">{gameMode === 'unlimited' ? 'UNLIMITED' : `LVL ${currentLevel?.id}`}</h1>
              <div className="flex items-center gap-1.5 mt-0.5"><Coins className="w-2.5 h-2.5 text-yellow-500" /><span className="text-[9px] font-black text-white">{coins}</span></div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[8px] text-muted-foreground uppercase font-black">Score</p>
            <p className="font-headline text-lg font-black text-white">{score.toLocaleString()}</p>
          </div>
        </div>
        {gameMode === 'level' && currentLevel && (
          <div className="mt-2 p-2 bg-white/5 rounded-xl border border-white/5 space-y-1">
            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
              <span>{currentLevel.objective.type === 'score' ? 'Target' : 'Lines'}</span>
              <span className="text-secondary">{currentLevel.objective.type === 'score' ? `${score} / ${currentLevel.objective.target}` : `${linesCleared} / ${currentLevel.objective.target}`}</span>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <div ref={gridRef} className="grid grid-cols-8 grid-rows-8 gap-0.5 p-2 glass-panel rounded-[1.5rem] border border-white/5 shadow-xl relative overflow-hidden" style={{ width: 'min(92vw, 340px)', height: 'min(92vw, 340px)' }}>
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
              <div key={`${r}-${c}`} className={cn("grid-cell relative cursor-pointer", isClearing && "animate-line-burst z-20", isPreviewing && !isClearing && "line-preview-highlight", activePowerup && "hover:bg-white/10")} onClick={() => handleCellClick(r, c)}>
                {cell !== null && !isClearing && (
                  <div
                    className={cn(
                      "block-unit primary",
                      placedBlocks.includes(`${r}-${c}`) && "animate-block-place"
                    )}
                  />
                )}
                {ghostType === 'valid' && <div className="block-ghost-valid absolute inset-[0.5px] z-10" />}
                {ghostType === 'invalid' && <div className="block-ghost-invalid absolute inset-[0.5px] z-10" />}
              </div>
            );
          }))}
        </div>
        {showCombo > 1 && (
          <div className="absolute -right-4 top-1/4 animate-combo pointer-events-none z-[100]">
            <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-lg font-black shadow-2xl border-2 border-white/40 italic">x{showCombo}</div>
          </div>
        )}
      </div>

      <div className="w-full max-w-[340px] mt-4 space-y-3 px-4 pb-4">
        <div className="flex justify-around items-center px-3 py-1.5 glass-panel rounded-xl border border-white/5">
           <Button variant="ghost" className={cn("flex flex-col h-12 w-12 gap-0.5 rounded-lg transition-all", activePowerup === 'hammer' && "bg-primary text-white scale-110 shadow-[0_0_15px_rgba(59,130,246,0.5)]")} onClick={() => {playButtonSound(); if (powerups.hammer <= 0) setIsShopOpen(true); else setActivePowerup(activePowerup === 'hammer' ? null : 'hammer'); }}><Hammer className="w-4 h-4" /><span className="text-[7px] font-black">{powerups.hammer}</span></Button>
           <Button variant="ghost" className={cn("flex flex-col h-12 w-12 gap-0.5 rounded-lg transition-all", activePowerup === 'bomb' && "bg-accent text-white scale-110 shadow-[0_0_15px_rgba(244,63,94,0.5)]")} onClick={() => {playButtonSound(); if (powerups.bomb <= 0) setIsShopOpen(true); else setActivePowerup(activePowerup === 'bomb' ? null : 'bomb'); }}><Bomb className="w-4 h-4" /><span className="text-[7px] font-black">{powerups.bomb}</span></Button>
           <Button variant="ghost" className="flex flex-col h-12 w-12 gap-0.5 rounded-lg" onClick={() => {playButtonSound(); useShuffle(); }}><Zap className={cn("w-4 h-4", powerups.shuffle > 0 ? "text-yellow-400" : "text-muted-foreground")} /><span className="text-[7px] font-black">{powerups.shuffle}</span></Button>
           <Button variant="ghost" className="flex flex-col h-12 w-12 gap-0.5 rounded-lg" onClick={() => {playButtonSound(); setIsShopOpen(true); }}><ShoppingBag className="w-4 h-4 text-primary" /><span className="text-[7px] font-black uppercase">Shop</span></Button>
           <Button variant="ghost" className="flex flex-col h-12 w-12 gap-0.5 rounded-lg" onClick={() => {playButtonSound(); resetGameState(); }}><RefreshCw className="w-4 h-4 opacity-40" /></Button>
        </div>
        <div className="flex justify-around items-center h-[110px] glass-panel rounded-[1.5rem] border border-white/5 p-3 overflow-hidden relative">
          {availableShapes.map((shape, i) => (
            <div key={i} className="flex items-center justify-center w-1/3 min-h-[80px] relative">
              {shape ? (
                <div className={cn("transition-all duration-200 transform-gpu", draggedShapeIndex === i ? "opacity-0 pointer-events-none" : "opacity-100 hover:scale-105 active:scale-95 cursor-grab")} onPointerDown={(e) => handlePointerDown(i, e)}><BlockPiece shape={shape} index={i} /></div>
              ) : (
                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center animate-pulse"><div className="w-1.5 h-1.5 rounded-full bg-primary/20" /></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {draggedShapeIndex !== null && availableShapes[draggedShapeIndex] && (
        <div className="fixed pointer-events-none z-[999] opacity-95 scale-100" style={{ transform: `translate3d(${dragPosition.x - dragOffset.x}px, ${dragPosition.y - dragOffset.y}px, 0)`, left: 0, top: 0, willChange: 'transform' }}><BlockPiece shape={availableShapes[draggedShapeIndex]!} index={-1} isDragging /></div>
      )}

      {showLevelIntro && currentLevel && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <Card className="max-w-[320px] w-full p-8 border-white/5 bg-white/[0.05] glass-panel text-center space-y-6 rounded-[2rem] shadow-2xl">
              <h2 className="text-3xl font-black italic tracking-tighter text-white uppercase leading-none">LEVEL {currentLevel.id}<br/><span className="text-primary">{currentLevel.title}</span></h2>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                 <p className="text-[10px] font-bold text-white mb-1 uppercase tracking-widest opacity-60">Objective</p>
                 <p className="text-lg font-black text-secondary">{currentLevel.objective.type === 'score' ? `Reach ${currentLevel.objective.target} pts` : `Clear ${currentLevel.objective.target} lines`}</p>
              </div>
              <Button className="w-full h-14 bg-primary text-primary-foreground text-lg font-black italic rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all" onClick={() => {playButtonSound(); setShowLevelIntro(false); }}>INITIALIZE</Button>
           </Card>
        </div>
      )}

      {isLevelComplete && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in duration-500">
           <Card className="max-w-[320px] w-full p-8 border-white/5 bg-white/[0.02] glass-panel text-center space-y-6 rounded-[2rem]">
              <h2 className="text-3xl font-black italic tracking-tighter text-white uppercase">PROTOCOL FULFILLED</h2>
              <Button className="w-full h-14 bg-secondary text-secondary-foreground text-lg font-black italic rounded-2xl shadow-2xl flex items-center justify-center gap-2" onClick={() => {playButtonSound(); if (currentLevel) { const nextLvl = getLevel(currentLevel.id + 1); startLevel(nextLvl); } }}>NEXT MISSION <ArrowRight className="w-5 h-5" /></Button>
           </Card>
        </div>
      )}

      {isGameOver && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-in fade-in duration-700">
          <Card className="max-w-[320px] w-full p-8 border-white/5 bg-white/[0.02] glass-panel text-center space-y-8 rounded-[2rem]">
            <h2 className="text-3xl font-black italic tracking-tighter text-white uppercase">Game Over</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 p-4 rounded-xl"><p className="text-[9px] uppercase font-black text-muted-foreground">Score</p><p className="font-headline text-2xl font-black text-secondary">{score}</p></div>
              <div className="bg-white/5 p-4 rounded-xl"><p className="text-[9px] uppercase font-black text-muted-foreground">Best</p><p className="font-headline text-2xl font-black text-primary">{highScore}</p></div>
            </div>
            <Button className="w-full h-16 bg-primary text-primary-foreground text-lg font-black italic rounded-2xl shadow-2xl uppercase" onClick={() => {playButtonSound(); resetGameState(); }}>Retry</Button>
          </Card>
        </div>
      )}
      {ShopUI}
      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        musicEnabled={musicEnabled}
        setMusicEnabled={setMusicEnabled}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        vibrationEnabled={vibrationEnabled}
        setVibrationEnabled={setVibrationEnabled}
      />
    </div>
  );
}
