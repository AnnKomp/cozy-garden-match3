import React, { useEffect, useState } from 'react';
import { registerVisit } from '../game/achievements';
import { getGoalCurrent, getGoalIcon } from '../game/goals';
import { todayKey } from '../game/rewards';
import { isNewPlayer, markTutorialSeen } from '../game/settings';
import { setHaptics } from '../game/sound';
import { useAchievements } from '../hooks/useAchievements';
import { useDaily } from '../hooks/useDaily';
import { GRID_SIZE, useGame } from '../hooks/useGame';
import { useInventory } from '../hooks/useInventory';
import { useNotice } from '../hooks/useNotice';
import { usePrefs } from '../hooks/usePrefs';
import { useSettings } from '../hooks/useSettings';
import { AchievementsScreen } from './AchievementsScreen';
import { BoosterBar } from './BoosterBar';
import { BottomBar } from './BottomBar';
import { DailyReward } from './DailyReward';
import { GameGrid } from './GameGrid';
import { GardenScreen } from './GardenScreen';
import { GoalsCard } from './GoalsCard';
import { HomeScreen } from './HomeScreen';
import { ResultScreen } from './ResultScreen';
import { SettingsScreen } from './SettingsScreen';
import { getTheme, makeButtonStyle } from './theme';
import { TopBar } from './TopBar';
import { Tutorial } from './Tutorial';

export const Board: React.FC = () => {
  const [newPlayer] = useState<boolean>(isNewPlayer);

  const { settings, updateSettings } = useSettings();
  const prefs = usePrefs();
  const { notice, setNotice, showNotice } = useNotice();
  const { inv, setInv, addItems, spendItem } = useInventory();
  const { stats, unlocked, statsRef, commitStats } = useAchievements(showNotice, addItems);
  const daily = useDaily({ inv, setInv, startOpen: !newPlayer, soundOn: prefs.soundOn });

  const [onHome, setOnHome] = useState(true);
  const [gardenMode, setGardenMode] = useState<'reward' | 'browse' | null>(null);
  const [showAch, setShowAch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(newPlayer);

  const paused =
    onHome || daily.showDaily || !!gardenMode || showAch || showSettings || showTutorial;

  const game = useGame({
    soundOn: prefs.soundOn,
    isDark: prefs.isDark,
    hintsOn: settings.hints,
    paused,
    statsRef,
    commitStats,
    showNotice,
    setNotice,
    inv,
    spendItem,
    ensureMusicStarted: prefs.ensureMusicStarted,
  });

  useEffect(() => {
    commitStats(registerVisit(statsRef.current, todayKey()), game.levelNum - 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setHaptics(settings.haptics && !settings.calm);
  }, [settings.haptics, settings.calm]);

  useEffect(() => {
    if (settings.noFail && game.status === 'lost') {
      game.takeExtraMoves();
      showNotice('🌿 Ещё 5 ходов, не торопитесь', 2200);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.noFail, game.status]);

  const closeTutorial = () => {
    markTutorialSeen();
    setShowTutorial(false);
    daily.offerIfAvailable();
  };

  const handleClaim = () =>
    daily.claim(() =>
      commitStats({ ...statsRef.current, gifts: statsRef.current.gifts + 1 }, game.levelNum - 1)
    );

  const handlePlay = () => {
    prefs.ensureMusicStarted();
    setOnHome(false);
  };

  const theme = getTheme(prefs.isDark);
  const buttonStyle = makeButtonStyle(theme, prefs.isDark);
  const zoomStyle: React.CSSProperties = settings.textScale !== 1 ? { zoom: settings.textScale } : {};
  const showResult = !(settings.noFail && game.status === 'lost');

  return (
    <div
      className={settings.calm ? 'calm' : undefined}
      style={{
        minHeight: '100dvh',
        background: theme.bg,
        color: theme.text,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        transition: 'background 0.35s ease, color 0.3s ease',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <style>{`
        @keyframes scoreFloatUp {
          0% { opacity: 0; transform: translateY(6px) scale(0.92); }
          20% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-28px) scale(1.04); }
        }
        @keyframes tileDropIn {
          0% { opacity: 0; transform: translateY(-18px) scale(0.86); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes tileVanish {
          0% { opacity: 1; transform: scale(1); }
          35% { opacity: 0.95; transform: scale(1.12); }
          100% { opacity: 0; transform: scale(0.32); }
        }
        @keyframes hintPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hint-cell { animation: none !important; }
        }
        .calm *, .calm *::before, .calm *::after {
          animation: none !important;
          transition: none !important;
        }
        .calm .rs-star { opacity: 1 !important; }
      `}</style>

      {onHome ? (
        <HomeScreen
          theme={theme}
          isDark={prefs.isDark}
          levelNum={game.levelNum}
          musicOn={prefs.musicOn}
          soundOn={prefs.soundOn}
          claimable={daily.claimable}
          unlockedCount={unlocked.length}
          onPlay={handlePlay}
          onMusic={prefs.toggleMusic}
          onSound={prefs.toggleSound}
          onTheme={prefs.toggleTheme}
          onDaily={daily.openDaily}
          onAchievements={() => setShowAch(true)}
          onSettings={() => setShowSettings(true)}
        />
      ) : (
        <>
          <TopBar
            theme={theme}
            isDark={prefs.isDark}
            buttonStyle={buttonStyle}
            zoomStyle={zoomStyle}
            levelId={game.level.id}
            levelTitle={game.level.title}
            displayScore={game.displayScore}
            scoreBump={game.scoreBump}
            popups={game.popups}
            claimable={daily.claimable}
            musicOn={prefs.musicOn}
            soundOn={prefs.soundOn}
            onGarden={() => setGardenMode('browse')}
            onDaily={daily.openDaily}
            onMusic={prefs.toggleMusic}
            onSound={prefs.toggleSound}
            onTheme={prefs.toggleTheme}
          />

          <GoalsCard
            theme={theme}
            isDark={prefs.isDark}
            zoomStyle={zoomStyle}
            goals={game.level.goals}
            progress={game.progress}
            movesLeft={game.movesLeft}
          />

          <GameGrid
            board={game.board}
            ice={game.ice}
            selected={game.selected}
            clearingKeys={game.clearingKeys}
            hint={game.hint}
            theme={theme}
            isDark={prefs.isDark}
            size={GRID_SIZE}
            onPointerDown={game.handlePointerDown}
            onPointerUp={game.handlePointerUp}
          >
            {game.status !== 'playing' && showResult && (
              <ResultScreen
                status={game.status}
                levelId={game.level.id}
                movesLeft={game.movesLeft}
                totalMoves={game.level.moves}
                score={game.displayScore}
                goals={game.level.goals.map((g) => ({
                  icon: getGoalIcon(g),
                  curr: getGoalCurrent(g, game.progress),
                  target: g.target,
                }))}
                isDark={prefs.isDark}
                colors={theme}
                onNext={() => {
                  game.loadLevel(game.levelNum + 1);
                  setGardenMode('reward');
                }}
                onExtra={game.takeExtraMoves}
                onRetry={() => game.loadLevel(game.levelNum)}
              />
            )}
          </GameGrid>

          <BoosterBar
            theme={theme}
            isDark={prefs.isDark}
            zoomStyle={zoomStyle}
            inv={inv}
            boosterActive={game.boosterActive}
            canUndo={game.canUndo}
            onUndo={game.undoMove}
            onUse={game.applyBooster}
          />

          <BottomBar
            theme={theme}
            buttonStyle={buttonStyle}
            zoomStyle={zoomStyle}
            notice={notice}
            unlockedCount={unlocked.length}
            onHome={() => setOnHome(true)}
            onSettings={() => setShowSettings(true)}
            onAchievements={() => setShowAch(true)}
          />
        </>
      )}

      {daily.showDaily && (
        <DailyReward
          isDark={prefs.isDark}
          colors={theme}
          daily={daily.daily}
          canClaim={daily.claimable}
          lastReward={daily.lastReward}
          onClaim={handleClaim}
          onClose={daily.closeDaily}
        />
      )}

      {gardenMode && (
        <GardenScreen
          mode={gardenMode}
          gardenDone={game.levelNum - 1}
          isDark={prefs.isDark}
          colors={theme}
          onClose={() => setGardenMode(null)}
        />
      )}

      {showAch && (
        <AchievementsScreen
          isDark={prefs.isDark}
          colors={theme}
          stats={stats}
          levels={game.status === 'won' ? game.levelNum : game.levelNum - 1}
          unlocked={unlocked}
          onClose={() => setShowAch(false)}
        />
      )}

      {showSettings && (
        <SettingsScreen
          isDark={prefs.isDark}
          colors={theme}
          settings={settings}
          onChange={updateSettings}
          onTutorial={() => {
            setShowSettings(false);
            setShowTutorial(true);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showTutorial && <Tutorial isDark={prefs.isDark} colors={theme} onClose={closeTutorial} />}
    </div>
  );
};
