import React, { useEffect, useState, useCallback } from 'react';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { ConfirmExitModal } from './components/common/ConfirmExitModal';
import { NotificationPreview } from './components/common/NotificationPreview';
import { OfflineBanner } from './components/common/OfflineBanner';
import { NprepHome } from './components/home/NprepHome';
import { GamesHub } from './components/hub/GamesHub';
import { FastestFingerFirst } from './components/games/FastestFingerFirst';
import { RapidFire } from './components/games/RapidFire';
import { HeadToHeadShowdown } from './components/games/HeadToHeadShowdown';
import { getOrCreatePlayerId } from './services/identityService';
import {
  getRapidFireBestScore,
  getJourneyDay,
  setJourneyDay as persistJourneyDay,
  getRecentResults,
  getInterruptedSession,
  clearInterruptedSession,
  getCompletedGamesCount,
  getSelectedLevel,
  setSelectedLevel as persistSelectedLevel,
  getLevelPerformance,
} from './services/storageService';
import {
  ANALYTICS_EVENTS,
  trackEvent,
  getDistinctGameActiveDays,
} from './services/analyticsService';

const GAME_TITLES = {
  fastest_finger_first: 'Fastest Finger First',
  rapid_fire: 'Rapid Fire',
  head_to_head: 'Head-to-Head Showdown',
};

export function App() {
  const [playerId] = useState(() => getOrCreatePlayerId());
  const [activeTab, setActiveTab] = useState('home');
  const [inDailyDose, setInDailyDose] = useState(false);
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const [activeGame, setActiveGame] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(() => getSelectedLevel());
  const [levelPerformance, setLevelPerformance] = useState(() => getLevelPerformance());
  const [resumePayload, setResumePayload] = useState(null);
  const [showExitModal, setShowExitModal] = useState(false);
  const [notifPreviewItem, setNotifPreviewItem] = useState(null);

  const [browserOffline, setBrowserOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  const [rapidFireBest, setRapidFireBest] = useState(() => getRapidFireBestScore());
  const [journeyDay, setJourneyDay] = useState(() => getJourneyDay());
  const [recentResults, setRecentResults] = useState(() => getRecentResults());
  const [interruptedSession, setInterruptedSession] = useState(() => getInterruptedSession());
  const [activeDays, setActiveDays] = useState(() => getDistinctGameActiveDays());
  const [completedGamesCount, setCompletedGamesCount] = useState(() => getCompletedGamesCount());

  useEffect(() => {
    const onOffline = () => setBrowserOffline(true);
    const onOnline = () => setBrowserOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // Intercept Android hardware/gesture Back button while inside an active game
  useEffect(() => {
    if (!activeGame) return undefined;

    window.history.pushState({ inGame: activeGame }, '');
    const handlePopState = () => {
      setShowExitModal(true);
      window.history.pushState({ inGame: activeGame }, '');
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeGame]);

  const refreshStats = useCallback(() => {
    setRapidFireBest(getRapidFireBestScore());
    setRecentResults(getRecentResults());
    setInterruptedSession(getInterruptedSession());
    setActiveDays(getDistinctGameActiveDays());
    setCompletedGamesCount(getCompletedGamesCount());
    setLevelPerformance(getLevelPerformance());
  }, []);

  const handleOpenDailyDose = useCallback(() => {
    trackEvent(ANALYTICS_EVENTS.GAMES_HUB_VIEWED, { playerId });
    setShowLevelPicker(true);
    setInDailyDose(true);
  }, [playerId]);

  const handleSelectLevel = useCallback((lvl) => {
    const saved = persistSelectedLevel(lvl);
    setSelectedLevel(saved);
    setShowLevelPicker(false);
  }, []);

  const handleSelectJourneyDay = useCallback((day) => {
    const saved = persistJourneyDay(day);
    setJourneyDay(saved);
  }, []);

  const handleSelectGame = useCallback(
    (gameId) => {
      const levelToUse = selectedLevel || 'beginner';
      trackEvent(ANALYTICS_EVENTS.GAME_SELECTED, {
        game_id: gameId,
        level: levelToUse,
        playerId,
      });
      setResumePayload(null);
      setActiveGame(gameId);
    },
    [playerId, selectedLevel]
  );

  const handleResumeInterrupted = useCallback(() => {
    if (!interruptedSession?.gameId) return;
    trackEvent(ANALYTICS_EVENTS.GAME_SELECTED, {
      game_id: interruptedSession.gameId,
      resumed: true,
    });
    setResumePayload(interruptedSession);
    setActiveGame(interruptedSession.gameId);
  }, [interruptedSession]);

  const handleDiscardInterrupted = useCallback(() => {
    clearInterruptedSession();
    setInterruptedSession(null);
    setResumePayload(null);
  }, []);

  const handleExitToHubDirect = useCallback(() => {
    if (activeGame) {
      trackEvent(ANALYTICS_EVENTS.RETURN_TO_GAMES_HUB, {
        from_game_id: activeGame,
      });
    }
    setShowExitModal(false);
    setActiveGame(null);
    setResumePayload(null);
    refreshStats();
  }, [activeGame, refreshStats]);

  const handleBackFromHeader = useCallback(() => {
    if (activeGame) {
      setShowExitModal(true);
    } else if (inDailyDose) {
      setInDailyDose(false);
    }
  }, [activeGame, inDailyDose]);

  const renderActiveGame = () => {
    const levelToUse = selectedLevel || 'beginner';

    switch (activeGame) {
      case 'fastest_finger_first':
        return (
          <FastestFingerFirst
            playerId={playerId}
            selectedLevel={levelToUse}
            onExitToHub={handleExitToHubDirect}
            onSwitchToSolo={() => handleSelectGame('rapid_fire')}
            isOffline={browserOffline}
          />
        );
      case 'rapid_fire':
        return (
          <RapidFire
            selectedLevel={levelToUse}
            onExitToHub={handleExitToHubDirect}
            isOffline={browserOffline}
            resumeData={resumePayload?.gameId === 'rapid_fire' ? resumePayload : null}
          />
        );
      case 'head_to_head':
        return (
          <HeadToHeadShowdown
            playerId={playerId}
            selectedLevel={levelToUse}
            onExitToHub={handleExitToHubDirect}
            onSwitchToSolo={() => handleSelectGame('rapid_fire')}
            isOffline={browserOffline}
          />
        );
      default:
        return null;
    }
  };

  const showBottomNav = !activeGame && !inDailyDose;

  return (
    <div className="np-app-viewport">
      <div className="np-app-shell">
        <div className="np-ios-statusbar" aria-hidden="true">
          <span>9:41</span>
          <span className="np-ios-island" />
          <span>5G 100%</span>
        </div>

        <Header
          playerId={playerId}
          title={
            activeGame
              ? GAME_TITLES[activeGame]
              : inDailyDose
              ? 'NPrep Daily Dose'
              : 'NPrep'
          }
          showBack={Boolean(activeGame || inDailyDose)}
          onBack={handleBackFromHeader}
          onOpenDailyDose={handleOpenDailyDose}
        />

        <OfflineBanner isOffline={browserOffline} />

        <main className={`np-main-scroll ${showBottomNav ? 'has-bottom-nav' : ''}`}>
          {activeGame ? (
            renderActiveGame()
          ) : inDailyDose ? (
            <GamesHub
              selectedLevel={selectedLevel}
              showLevelPicker={showLevelPicker}
              onRequestChangeLevel={() => setShowLevelPicker(true)}
              onSelectLevel={handleSelectLevel}
              levelPerformance={levelPerformance}
              completedGamesCount={completedGamesCount}
              journeyDay={journeyDay}
              onSelectJourneyDay={handleSelectJourneyDay}
              rapidFireBest={rapidFireBest}
              activeDays={activeDays}
              recentResults={recentResults}
              interruptedSession={interruptedSession}
              onResumeInterrupted={handleResumeInterrupted}
              onDiscardInterrupted={handleDiscardInterrupted}
              onSelectGame={handleSelectGame}
              onPreviewNotification={setNotifPreviewItem}
            />
          ) : activeTab === 'home' ? (
            <NprepHome
              onOpenDailyDose={handleOpenDailyDose}
              streakDays={activeDays}
            />
          ) : (
            <section className="np-card" style={{ padding: '18px' }}>
              <h2 style={{ margin: '0 0 6px', fontSize: '18px' }}>
                {activeTab.toUpperCase()}
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
                Existing NPrep section. Return to Home and tap <strong>NPrep Daily Dose</strong> to play the 3 learning games.
              </p>
              <button
                type="button"
                className="np-btn np-btn-primary"
                onClick={() => setActiveTab('home')}
              >
                Back to Home
              </button>
            </section>
          )}
        </main>

        {showBottomNav && (
          <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
        )}

        <ConfirmExitModal
          open={showExitModal}
          gameName={activeGame ? GAME_TITLES[activeGame] : ''}
          onStay={() => setShowExitModal(false)}
          onConfirmExit={handleExitToHubDirect}
        />

        <NotificationPreview
          open={Boolean(notifPreviewItem)}
          journeyItem={notifPreviewItem}
          onClose={() => setNotifPreviewItem(null)}
          onOpenGame={handleSelectGame}
        />
      </div>
    </div>
  );
}

export default App;
