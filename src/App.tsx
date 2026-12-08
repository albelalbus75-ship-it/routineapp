import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BellRing, Pause, Play, X } from 'lucide-react';
import { AdhkarView } from './components/AdhkarView';
import { AppUpdateDialog } from './components/AppUpdateDialog';
import { AsmaAllahView } from './components/AsmaAllahView';
import { FitnessView } from './components/FitnessView';
import { FloatingBottomBar } from './components/FloatingBottomBar';
import { FocusTimerSheet } from './components/FocusTimerSheet';
import { FocusView } from './components/FocusView';
import { HadithView } from './components/HadithView';
import { HijriCalendarView } from './components/HijriCalendarView';
import { HisnAlMuslimView } from './components/HisnAlMuslimView';
import { IslamicEventsView } from './components/IslamicEventsView';
import { JournalView } from './components/JournalView';
import { KnowledgeView } from './components/KnowledgeView';
import { LampLogin } from './components/LampLogin';
import { DeveloperContactModal } from './components/DeveloperContactModal';
import { DraggableTasbeehWidget } from './components/DraggableTasbeehWidget';
import { FloatingQuranPlayer } from './components/FloatingQuranPlayer';
import { LeftSideDock } from './components/LeftSideDock';
import { NavigationDrawer } from './components/NavigationDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrayerTimesView } from './components/PrayerTimesView';
import { QiblaCompassView } from './components/QiblaCompassView';
import { QuranView } from './components/QuranView';
import { RhythmView } from './components/RhythmView';
import { RoutineEditorSheet } from './components/RoutineEditorSheet';
import { RoutineProSuite } from './components/RoutineProSuite';
import { RoutinesView } from './components/RoutinesView';
import { SelfCareScreen } from './components/SelfCareScreen';
import { SettingsView } from './components/SettingsView';
import { SpiritualGoalsView } from './components/SpiritualGoalsView';
import { SpiritualHubView } from './components/SpiritualHubView';
import { StatsHubView } from './components/StatsHubView';
import { SurahReaderView } from './components/SurahReaderView';
import { TodayView } from './components/TodayView';
import { WaterView } from './components/WaterView';
import {
  calculateGratitudeStreak,
  calculateRoutineStreak,
  toDateKey,
} from './data/defaults';
import { getGenderTheme } from './data/genderThemes';
import { ALL_114_SURAHS } from './data/quranData';
import { useDailyReminders } from './hooks/useDailyReminders';
import { useQuranAudio } from './hooks/useQuranAudio';
import { useRoutineStore } from './hooks/useRoutineStore';
import { signInWithGoogle, signOutUser } from './firebase.js';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import type { AppLanguage } from './i18n/translations';
import { AppTab, Gender, RoutineItem, RoutineTemplate } from './types/routine';
import { QuranLastRead, SurahMeta } from './types/quran';
import { SpiritualSectionType } from './types/spiritual';
import {
  AppVersionConfig,
  ensureAppVersionDocInFirestore,
  fetchAppVersionConfig,
  getCurrentAppVersionCode,
  getCurrentAppVersionName,
  hasCheckedUpdateInThisSession,
  isUpdateAvailable,
  markUpdateCheckedInThisSession,
} from './services/appUpdateService';
import { stopAdhanAudio } from './utils/notificationSounds';
import { emitSaveToast } from './utils/saveToast';
import { registerSW } from 'virtual:pwa-register';

interface NavSnapshot {
  tab: AppTab;
  spiritualSubSection: 'hub' | SpiritualSectionType;
  selectedSurah: SurahMeta | null;
}

export default function App() {
  const {
    state,
    authReady,
    firebaseUser,
    syncStatus,
    syncError,
    getLogForDate,
    toggleRoutineCompletion,
    toggleStepCompletion,
    markRoutineDone,
    updateWater,
    updateDailyCheckIn,
    upsertRoutine,
    toggleRoutineEnabled,
    deleteRoutine,
    toggleRoutineDay,
    updateUserProfile,
    updateCycleSettings,
    updatePreferences,
    resetToDefaults,
    importData,
    exportData,
    upsertCategory,
    deleteCategory,
    saveJournalEntry,
    toggleSelfCareActivity,
    addSelfCareActivity,
    deleteSelfCareActivity,
    setupAccount,
    updateGender,
    logWorkout,
    deleteWorkoutLog,
    logFocusSession,
    deleteFocusSession,
  } = useRoutineStore();

  const [routineProMode, setRoutineProMode] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [spiritualSubSection, setSpiritualSubSection] = useState<'hub' | SpiritualSectionType>('hub');
  const [selectedSurah, setSelectedSurah] = useState<SurahMeta | null>(null);
  const [historyStack, setHistoryStack] = useState<NavSnapshot[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [manualLocked, setManualLocked] = useState<boolean>(false);
  const [showDeveloperContact, setShowDeveloperContact] = useState<boolean>(false);
  const [activeUpdateConfig, setActiveUpdateConfig] = useState<AppVersionConfig | null>(null);
  const [updateDialogOpen, setUpdateDialogOpen] = useState<boolean>(false);
  const startupUpdateCheckedRef = useRef<boolean>(false);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [timerRoutine, setTimerRoutine] = useState<RoutineItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<RoutineItem | null>(null);
  const [showSetupScreen, setShowSetupScreen] = useState(false);
  const [quranLastRead, setQuranLastRead] = useState<QuranLastRead | null>(() => {
    try {
      const saved = localStorage.getItem('routineher_quran_last_read');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const quranAudio = useQuranAudio();

  // تشغيل التذكيرات اليومية المحلية للماء والمهام والتمارين (تعمل دون إنترنت)
  const todayRealKey = toDateKey(new Date());
  const todayRealLog = getLogForDate(todayRealKey);
  const dailyReminders = useDailyReminders({
    preferences: state.preferences,
    routines: state.routines,
    todayLog: todayRealLog,
    workoutLogs: state.workoutLogs ?? [],
  });

  const navigateTo = useCallback(
    (next: Partial<NavSnapshot>) => {
      const targetTab = next.tab ?? activeTab;
      const targetSub = next.spiritualSubSection ?? (next.tab ? 'hub' : spiritualSubSection);
      const targetSurah =
        next.selectedSurah !== undefined ? next.selectedSurah : next.tab ? null : selectedSurah;

      if (
        targetTab === activeTab &&
        targetSub === spiritualSubSection &&
        targetSurah?.number === selectedSurah?.number
      ) {
        return;
      }

      setHistoryStack((prev) => [
        ...prev.slice(-29),
        {
          tab: activeTab,
          spiritualSubSection,
          selectedSurah,
        },
      ]);

      setActiveTab(targetTab);
      setSpiritualSubSection(targetSub);
      setSelectedSurah(targetSurah);
    },
    [activeTab, spiritualSubSection, selectedSurah]
  );

  const handleSelectTab = useCallback(
    (tab: AppTab) => {
      navigateTo({
        tab,
        spiritualSubSection: 'hub',
        selectedSurah: null,
      });
    },
    [navigateTo]
  );

  const handleSelectSpiritualSection = useCallback(
    (section: SpiritualSectionType) => {
      if (section === 'quran') {
        navigateTo({ tab: 'quran', spiritualSubSection: 'hub', selectedSurah: null });
      } else if (section === 'adhkar') {
        navigateTo({ tab: 'adhkar', spiritualSubSection: 'hub', selectedSurah: null });
      } else if (section === 'prayer') {
        navigateTo({ tab: 'prayer', spiritualSubSection: 'hub', selectedSurah: null });
      } else {
        navigateTo({ tab: 'spiritual', spiritualSubSection: section, selectedSurah: null });
      }
    },
    [navigateTo]
  );

  const handleSelectSurah = useCallback(
    (surah: SurahMeta) => {
      navigateTo({ tab: 'quran', selectedSurah: surah });
    },
    [navigateTo]
  );

  const canGoBack =
    historyStack.length > 0 ||
    selectedSurah !== null ||
    (activeTab === 'spiritual' && spiritualSubSection !== 'hub') ||
    activeTab !== 'today';

  const handleStepBack = useCallback(() => {
    if (historyStack.length > 0) {
      const prev = historyStack[historyStack.length - 1];
      setHistoryStack((stack) => stack.slice(0, -1));
      setActiveTab(prev.tab);
      setSpiritualSubSection(prev.spiritualSubSection);
      setSelectedSurah(prev.selectedSurah);
      return;
    }

    if (selectedSurah !== null) {
      setSelectedSurah(null);
      return;
    }

    if (activeTab === 'spiritual' && spiritualSubSection !== 'hub') {
      setSpiritualSubSection('hub');
      return;
    }

    if (activeTab !== 'today') {
      setActiveTab('today');
    }
  }, [historyStack, selectedSurah, activeTab, spiritualSubSection]);

  const handleUpdateLastRead = useCallback(
    (surahNumber: number, surahName: string, ayahNumber: number) => {
      const item: QuranLastRead = { surahNumber, surahName, ayahNumber, timestamp: Date.now() };
      setQuranLastRead(item);
      try {
        localStorage.setItem('routineher_quran_last_read', JSON.stringify(item));
      } catch {}
    },
    []
  );

  const activeLang: AppLanguage = state.preferences.language === 'en' ? 'en' : 'ar';
  const genderTheme = getGenderTheme(state.user.gender, activeLang);

  // Register PWA service worker for offline & desktop/mobile install support
  useEffect(() => {
    registerSW({ immediate: true });
  }, []);

  // Keep document title synced with active GenderTheme (Routine Her / Routine Pro)
  useEffect(() => {
    document.title = `${genderTheme.appName} ${genderTheme.emoji} — ${genderTheme.tagline}`;
  }, [genderTheme]);

  // If gender switches to male while on Cycle tab, navigate safely to Today
  useEffect(() => {
    if (!genderTheme.showCycleTracking && activeTab === 'rhythm') {
      setActiveTab('today');
    }
  }, [genderTheme.showCycleTracking, activeTab]);

  const handleSwitchGender = (nextGender: Gender) => {
    updateGender(nextGender);
    if (nextGender === 'male' && activeTab === 'rhythm') {
      setActiveTab('today');
    }
  };

  // إذا كان المستخدم مسجلاً بحساب Google في Firebase يتم دخوله تلقائياً (حتى أوفلاين)
  useEffect(() => {
    if (authReady && firebaseUser && !manualLocked) {
      setIsAuthenticated(true);
    }
  }, [authReady, firebaseUser, manualLocked]);

  // ضمان وجود مستند app_config/version في Firestore عند تسجيل الدخول
  useEffect(() => {
    if (authReady && firebaseUser) {
      void ensureAppVersionDocInFirestore();
    }
  }, [authReady, firebaseUser]);

  // فحص وجود تحديث جديد مرة واحدة فقط عند فتح التطبيق (مقارنة versionCode الحالي مع latestVersionCode في Firestore)
  useEffect(() => {
    if (!authReady) return;
    if (startupUpdateCheckedRef.current || hasCheckedUpdateInThisSession()) return;
    startupUpdateCheckedRef.current = true;
    markUpdateCheckedInThisSession();

    let cancelled = false;
    void (async () => {
      const config = await fetchAppVersionConfig();
      if (cancelled || !config) return;
      const currentCode = getCurrentAppVersionCode();
      if (isUpdateAvailable(currentCode, config)) {
        setActiveUpdateConfig(config);
        setUpdateDialogOpen(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady]);

  if (syncError) {
    throw syncError;
  }

  const effectiveAuthenticated = isAuthenticated || (Boolean(firebaseUser) && !manualLocked);

  const handleChangeLanguage = useCallback(
    (nextLang: AppLanguage) => {
      updatePreferences({ language: nextLang });
    },
    [updatePreferences]
  );

  // Standalone Lamp Desk Login, User Management & Account Setup Screen (Merged)
  if (!effectiveAuthenticated || showSetupScreen) {
    return (
      <LanguageProvider language={activeLang} onChangeLanguage={handleChangeLanguage}>
        <LampLogin
          initialSetupMode={showSetupScreen || (!firebaseUser && !state.user.accountSetupCompleted)}
          onLoginSuccess={(user) => {
            setupAccount({
              fullName: user.name,
              username: user.username,
              gender: user.gender,
              phone: user.phone,
              pin: user.hashedPin,
            });
            setManualLocked(false);
            setIsAuthenticated(true);
            setShowSetupScreen(false);
          }}
          onGoogleSuccess={(displayName, gender) => {
            if (!state.user.accountSetupCompleted) {
              setupAccount({
                fullName:
                  displayName || state.user.name || (activeLang === 'en' ? 'User' : 'المستخدم'),
                username: state.user.username || 'user',
                gender,
              });
            }
            setManualLocked(false);
            setIsAuthenticated(true);
            setShowSetupScreen(false);
          }}
          onCloseOrSkip={() => {
            setManualLocked(false);
            setIsAuthenticated(true);
            setShowSetupScreen(false);
          }}
          onOpenContact={() => setShowDeveloperContact(true)}
          supportPhone="+967 775 526 937"
          supportWhatsapp="https://wa.me/967775526937"
        />
        <DeveloperContactModal
          isOpen={showDeveloperContact}
          onClose={() => setShowDeveloperContact(false)}
        />
        <AppUpdateDialog
          isOpen={updateDialogOpen}
          currentVersionName={getCurrentAppVersionName()}
          currentVersionCode={getCurrentAppVersionCode()}
          versionConfig={activeUpdateConfig}
          accentColor={genderTheme.primaryColor}
          onDismiss={() => setUpdateDialogOpen(false)}
        />
      </LanguageProvider>
    );
  }

  const selectedDateKey = toDateKey(selectedDate);
  const currentLog = getLogForDate(selectedDateKey);

  const handleOpenNewRoutine = () => {
    setEditingRoutine(null);
    setEditorOpen(true);
  };

  const handleOpenEditRoutine = (routine: RoutineItem) => {
    setEditingRoutine(routine);
    setEditorOpen(true);
  };

  const handleAddTemplate = (template: RoutineTemplate) => {
    upsertRoutine({
      title: template.title,
      block: template.block,
      category: template.category,
      scheduledTime: template.scheduledTime,
      durationMinutes: template.durationMinutes,
      iconName: template.iconName,
      daysOfWeek: template.daysOfWeek,
      steps: template.steps.map((label, idx) => ({
        id: `tpl-step-${Date.now()}-${idx}`,
        label,
      })),
      notes: template.notes,
    });
    emitSaveToast('task');
  };

  const todayDow = new Date().getDay();
  const scheduledToday = state.routines.filter(
    (r) => r.enabled && r.daysOfWeek.includes(todayDow)
  ).length;
  const completedTodayCount = currentLog.completedRoutineIds.filter((id) =>
    state.routines.some((r) => r.id === id && r.enabled && r.daysOfWeek.includes(todayDow))
  ).length;

  // حساب سلاسل الالتزام الحقيقية من السجلات المحفوظة
  const routineStreakDays = calculateRoutineStreak(state.logs, state.routines);
  const gratitudeStreakDays = calculateGratitudeStreak(state.journalEntries, state.logs);

  return (
    <LanguageProvider language={activeLang} onChangeLanguage={handleChangeLanguage}>
      <AppShellLocalizedWrapper>
        {routineProMode ? (
          <>
            <RoutineProSuite
              onOpenClassicScreen={(tab) => {
                setRoutineProMode(false);
                handleSelectTab(tab);
              }}
              onOpenSupport={() => setShowDeveloperContact(true)}
              onOpenAccountLock={() => {
                setManualLocked(true);
                setIsAuthenticated(false);
              }}
            />

            <FloatingQuranPlayer
              audio={quranAudio}
              activeTab={activeTab}
              genderTheme={genderTheme}
              onSelectSurah={(surah) => {
                setRoutineProMode(false);
                handleSelectSurah(surah);
              }}
            />

            <DraggableTasbeehWidget isQuranPlaying={quranAudio.isPlaying} />
            <OfflineIndicator syncStatus={syncStatus} />

            <DeveloperContactModal
              isOpen={showDeveloperContact}
              onClose={() => setShowDeveloperContact(false)}
              onOpenLockScreen={() => {
                setShowDeveloperContact(false);
                setManualLocked(true);
                setIsAuthenticated(false);
              }}
            />
            <AppUpdateDialog
              isOpen={updateDialogOpen}
              currentVersionName={getCurrentAppVersionName()}
              currentVersionCode={getCurrentAppVersionCode()}
              versionConfig={activeUpdateConfig}
              accentColor="#D4AF37"
              onDismiss={() => setUpdateDialogOpen(false)}
            />
          </>
        ) : (
          <>
            <div
              dir="rtl"
              className="sticky top-0 z-50 bg-[#0F0F10] border-b border-[#D4AF37]/40 px-4 py-2.5 flex items-center justify-between"
            >
              <span className="text-xs font-bold text-zinc-300">
                أدوات Routine Pro المتقدمة (المصحف، مواقيت الصلاة، الإعدادات)
              </span>
              <button
                type="button"
                onClick={() => setRoutineProMode(true)}
                className="rounded-xl bg-[#D4AF37] px-3.5 py-1.5 text-xs font-black text-[#0F0F10] hover:brightness-110 transition cursor-pointer"
              >
                ← العودة إلى Routine Pro
              </button>
            </div>
            <NavigationDrawer
              activeTab={activeTab}
              activeSpiritualSection={spiritualSubSection}
              onSelectTab={handleSelectTab}
              onSelectSpiritualSection={handleSelectSpiritualSection}
              canGoBack={canGoBack}
              onStepBack={handleStepBack}
              onOpenNewRoutine={handleOpenNewRoutine}
              userName={
                state.user.name && state.user.name !== 'المستخدم'
                  ? state.user.name
                  : activeLang === 'en'
                    ? 'User'
                    : 'المستخدم'
              }
              streakDays={routineStreakDays}
              completedToday={completedTodayCount}
              totalToday={scheduledToday}
              isDarkTheme={state.preferences.theme === 'dark'}
              onThemeToggle={(dark) =>
                updatePreferences({ theme: dark ? 'dark' : 'light' })
              }
              genderTheme={genderTheme}
              onSwitchGender={handleSwitchGender}
              onReopenSetup={() => setShowSetupScreen(true)}
              onOpenContact={() => setShowDeveloperContact(true)}
              onLockApp={() => {
                setManualLocked(true);
                setIsAuthenticated(false);
              }}
              hideGenderSwitch={true}
            />

            <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-24">
              {authReady && !firebaseUser && (
                <CloudSyncBanner
                  accentColor={genderTheme.primaryColor}
                  onSignIn={() => {
                    void signInWithGoogle().catch(() => {});
                  }}
                />
              )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${spiritualSubSection}-${selectedSurah?.number ?? 'list'}-${state.user.gender}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            {activeTab === 'today' && (
              <TodayView
                user={state.user}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                routines={state.routines}
                log={currentLog}
                allLogs={state.logs}
                cycle={state.cycle}
                categories={state.categories}
                workoutLogs={state.workoutLogs ?? []}
                streakDays={routineStreakDays}
                onNavigateTab={handleSelectTab}
                onToggleRoutine={(routineId) =>
                  toggleRoutineCompletion(selectedDateKey, routineId)
                }
                onToggleStep={(routineId, stepId) =>
                  toggleStepCompletion(selectedDateKey, routineId, stepId)
                }
                onUpdateWater={(delta) => updateWater(selectedDateKey, delta)}
                onUpdateCheckIn={(patch) => updateDailyCheckIn(selectedDateKey, patch)}
                onStartTimer={(routine) => setTimerRoutine(routine)}
                onEditRoutine={handleOpenEditRoutine}
                onOpenNewRoutine={handleOpenNewRoutine}
                onGoToAdhkar={() =>
                  navigateTo({ tab: 'adhkar', spiritualSubSection: 'hub', selectedSurah: null })
                }
              />
            )}

            {activeTab === 'fitness' && (
              <FitnessView
                gender={state.user.gender}
                genderTheme={genderTheme}
                workoutLogs={state.workoutLogs ?? []}
                onLogWorkout={logWorkout}
                onDeleteWorkoutLog={deleteWorkoutLog}
              />
            )}

            {activeTab === 'prayer' && (
              <PrayerTimesView logs={state.logs} genderTheme={genderTheme} />
            )}

            {activeTab === 'spiritual' &&
              (() => {
                switch (spiritualSubSection) {
                  case 'hisn':
                    return <HisnAlMuslimView genderTheme={genderTheme} />;
                  case 'calendar':
                    return <HijriCalendarView genderTheme={genderTheme} />;
                  case 'goals':
                    return <SpiritualGoalsView genderTheme={genderTheme} />;
                  case 'hadith':
                    return <HadithView genderTheme={genderTheme} />;
                  case 'asma':
                    return <AsmaAllahView genderTheme={genderTheme} />;
                  case 'knowledge':
                    return <KnowledgeView genderTheme={genderTheme} />;
                  case 'events':
                    return <IslamicEventsView genderTheme={genderTheme} />;
                  default:
                    return (
                      <SpiritualHubView
                        genderTheme={genderTheme}
                        onNavigateTab={handleSelectTab}
                        onSelectSubSection={handleSelectSpiritualSection}
                      />
                    );
                }
              })()}

            {activeTab === 'quran' &&
              (selectedSurah ? (
                <SurahReaderView
                  surah={selectedSurah}
                  genderTheme={genderTheme}
                  lastRead={quranLastRead}
                  audio={quranAudio}
                  onSelectSurah={handleSelectSurah}
                  onUpdateLastRead={handleUpdateLastRead}
                />
              ) : (
                <QuranView
                  genderTheme={genderTheme}
                  lastRead={quranLastRead}
                  audio={quranAudio}
                  onSelectSurah={handleSelectSurah}
                />
              ))}

            {activeTab === 'water' && (
              <WaterView
                logs={state.logs}
                dailyWaterGoal={state.preferences.dailyWaterGoal}
                gender={state.user.gender}
                onUpdateWater={(dateKey, delta) => updateWater(dateKey, delta)}
              />
            )}

            {activeTab === 'adhkar' && (
              <AdhkarView
                logs={state.logs}
                genderTheme={genderTheme}
                onUpdateAdhkarCount={() => {}}
              />
            )}

            {activeTab === 'qibla' && <QiblaCompassView gender={state.user.gender} />}

            {activeTab === 'stats' && (
              <StatsHubView
                gender={state.user.gender}
                logs={state.logs}
                routines={state.routines}
                workoutLogs={state.workoutLogs ?? []}
                focusSessions={state.focusSessions ?? []}
                dailyWaterGoal={state.preferences.dailyWaterGoal}
                categories={state.categories}
                onOpenAdhkar={() => handleSelectTab('adhkar')}
              />
            )}

            {activeTab === 'focus' && (
              <FocusView
                routines={state.routines}
                focusSessions={state.focusSessions ?? []}
                gender={state.user.gender}
                onLogSession={logFocusSession}
                onDeleteSession={deleteFocusSession}
              />
            )}

            {activeTab === 'routines' && (
              <RoutinesView
                routines={state.routines}
                gender={state.user.gender}
                categories={state.categories}
                completedTodayIds={currentLog.completedRoutineIds}
                logs={state.logs}
                onToggleCompleteToday={(routineId) =>
                  toggleRoutineCompletion(selectedDateKey, routineId)
                }
                onToggleDay={toggleRoutineDay}
                onToggleEnabled={toggleRoutineEnabled}
                onEditRoutine={handleOpenEditRoutine}
                onDeleteRoutine={deleteRoutine}
                onOpenNewRoutine={handleOpenNewRoutine}
                onAddTemplate={handleAddTemplate}
              />
            )}

            {activeTab === 'rhythm' && genderTheme.showCycleTracking && (
              <RhythmView
                routines={state.routines}
                logs={state.logs}
                cycle={state.cycle}
                cycleTrackingEnabled={state.user.cycleTrackingEnabled}
                onToggleCycleTracking={(enabled) =>
                  updateUserProfile({ cycleTrackingEnabled: enabled })
                }
                onUpdateCycle={updateCycleSettings}
              />
            )}

            {activeTab === 'journal' && (
              <JournalView
                user={state.user}
                logs={state.logs}
                routines={state.routines}
                preferences={state.preferences}
                onUpdateUser={updateUserProfile}
                onUpdateTodayReflection={(reflection) =>
                  updateDailyCheckIn(toDateKey(new Date()), { reflection })
                }
                onUpdatePreferences={updatePreferences}
                onExportData={exportData}
                onImportData={importData}
                onResetDefaults={resetToDefaults}
              />
            )}

            {activeTab === 'selfcare' && (
              <SelfCareScreen
                currentDateKey={selectedDateKey}
                gender={state.user.gender}
                activities={state.selfCareActivities[selectedDateKey] ?? []}
                journalEntry={state.journalEntries[selectedDateKey]}
                journalHistory={Object.values(state.journalEntries).sort(
                  (a, b) => b.createdAt - a.createdAt
                )}
                gratitudeStreak={gratitudeStreakDays}
                onSaveJournal={saveJournalEntry}
                onToggleActivity={toggleSelfCareActivity}
                onAddActivity={addSelfCareActivity}
                onDeleteActivity={deleteSelfCareActivity}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                user={state.user}
                preferences={state.preferences}
                categories={state.categories}
                routines={state.routines}
                genderTheme={genderTheme}
                firebaseUser={firebaseUser}
                syncStatus={syncStatus}
                onSignInGoogle={async () => {
                  await signInWithGoogle();
                }}
                onSignOutGoogle={async () => {
                  try {
                    localStorage.removeItem('smart_salary_active_session_user');
                  } catch {}
                  await signOutUser().catch(() => {});
                  setManualLocked(true);
                  setIsAuthenticated(false);
                  setShowSetupScreen(false);
                }}
                onLogout={async () => {
                  try {
                    localStorage.removeItem('smart_salary_active_session_user');
                  } catch {}
                  await signOutUser().catch(() => {});
                  setManualLocked(true);
                  setIsAuthenticated(false);
                  setShowSetupScreen(false);
                }}
                onUpdateGender={handleSwitchGender}
                onUpdateUser={updateUserProfile}
                onReopenSetup={() => setShowSetupScreen(true)}
                onUpdatePreferences={updatePreferences}
                onTestReminder={(type) => dailyReminders.triggerReminder(type, undefined, true)}
                logsCount={Object.keys(state.logs).length}
                workoutsCount={(state.workoutLogs ?? []).length}
                focusSessionsCount={(state.focusSessions ?? []).length}
                onExportData={exportData}
                onImportData={importData}
                onResetDefaults={resetToDefaults}
                onUpsertCategory={upsertCategory}
                onDeleteCategory={deleteCategory}
                onOpenContact={() => setShowDeveloperContact(true)}
                onTriggerUpdateDialog={(config) => {
                  setActiveUpdateConfig(config);
                  setUpdateDialogOpen(true);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <FocusTimerSheet
        routine={timerRoutine}
        completedStepIds={
          timerRoutine ? currentLog.completedStepIds[timerRoutine.id] ?? [] : []
        }
        gender={state.user.gender}
        onToggleStep={(routineId, stepId) =>
          toggleStepCompletion(selectedDateKey, routineId, stepId)
        }
        onCompleteRoutine={(routineId) => markRoutineDone(selectedDateKey, routineId)}
        onClose={() => setTimerRoutine(null)}
      />

      <RoutineEditorSheet
        isOpen={editorOpen}
        editingRoutine={editingRoutine}
        gender={state.user.gender}
        categories={state.categories}
        onSave={(payload) => {
          upsertRoutine(payload);
          emitSaveToast('task');
        }}
        onDelete={deleteRoutine}
        onClose={() => setEditorOpen(false)}
      />

      <LeftSideDock
        activeTab={activeTab}
        activeSpiritualSection={spiritualSubSection}
        onSelectTab={handleSelectTab}
        onSelectSpiritualSection={handleSelectSpiritualSection}
        genderTheme={genderTheme}
      />

      <FloatingQuranPlayer
        audio={quranAudio}
        activeTab={activeTab}
        genderTheme={genderTheme}
        onSelectSurah={handleSelectSurah}
      />

      <DraggableTasbeehWidget isQuranPlaying={quranAudio.isPlaying} />
      <OfflineIndicator syncStatus={syncStatus} />

      {/* شريط التنبيه اليومي العائم (الماء / المهام / التمارين) */}
      {dailyReminders.activeAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white dark:bg-[#171B20] border border-[#6B2D5C]/35 dark:border-[#DBA3CE]/35 p-4 shadow-xl flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#6B2D5C]/12 text-[#6B2D5C] dark:text-[#DBA3CE]">
              <BellRing className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {dailyReminders.activeAlert.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
                {dailyReminders.activeAlert.body}
              </p>
              <div className="mt-2 flex items-center gap-2">
                {dailyReminders.activeAlert.type === 'water' && (
                  <button
                    type="button"
                    onClick={() => {
                      updateWater(todayRealKey, 1);
                      dailyReminders.dismissAlert();
                    }}
                    className="rounded-lg bg-[#2F79B8] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    {activeLang === 'en' ? '+1 Glass Now' : '+1 كوب ماء الآن'}
                  </button>
                )}
                {dailyReminders.activeAlert.type === 'routine' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectTab('today');
                      dailyReminders.dismissAlert();
                    }}
                    className="rounded-lg bg-[#6B2D5C] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    {activeLang === 'en' ? 'View Tasks' : 'عرض المهام'}
                  </button>
                )}
                {dailyReminders.activeAlert.type === 'workout' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectTab('fitness');
                      dailyReminders.dismissAlert();
                    }}
                    className="rounded-lg bg-[#3B8A5E] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    {activeLang === 'en' ? 'Open Workouts' : 'فتح التمارين'}
                  </button>
                )}
                {dailyReminders.activeAlert.type === 'prayer' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        stopAdhanAudio();
                        dailyReminders.dismissAlert();
                      }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      {activeLang === 'en' ? 'Stop Adhan' : 'إيقاف صوت الأذان'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectTab('prayer');
                        dailyReminders.dismissAlert();
                      }}
                      className="rounded-lg bg-[#6B2D5C] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      {activeLang === 'en' ? 'Prayer Times' : 'مواقيت الصلاة'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (dailyReminders.activeAlert?.type === 'prayer') {
                stopAdhanAudio();
              }
              dailyReminders.dismissAlert();
            }}
            aria-label={activeLang === 'en' ? 'Dismiss alert' : 'إغلاق التنبيه'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7A8494] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <FloatingBottomBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        genderTheme={genderTheme}
      />

      <DeveloperContactModal
        isOpen={showDeveloperContact}
        onClose={() => setShowDeveloperContact(false)}
        onOpenLockScreen={() => {
          setShowDeveloperContact(false);
          setManualLocked(true);
          setIsAuthenticated(false);
        }}
      />
      <AppUpdateDialog
        isOpen={updateDialogOpen}
        currentVersionName={getCurrentAppVersionName()}
        currentVersionCode={getCurrentAppVersionCode()}
        versionConfig={activeUpdateConfig}
        accentColor={genderTheme.primaryColor}
        onDismiss={() => setUpdateDialogOpen(false)}
      />
          </>
        )}
      </AppShellLocalizedWrapper>
    </LanguageProvider>
  );
}

function AppShellLocalizedWrapper({ children }: { children: React.ReactNode }) {
  const { dir } = useLanguage();
  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#F7F8FA] text-[#181D24] dark:bg-[#0F1215] dark:text-[#F1F4F8] transition-colors duration-150"
    >
      {children}
    </div>
  );
}

function CloudSyncBanner({
  accentColor,
  onSignIn,
}: {
  accentColor: string;
  onSignIn: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#171B20] border border-[#6B2D5C]/25 dark:border-[#DBA3CE]/25 px-4 py-3 shadow-xs">
      <div className="text-xs text-[#181D24] dark:text-[#F1F4F8]">
        <span className="font-bold">{t('cloud_banner_title')}</span>{' '}
        <span className="text-[#5B6472] dark:text-[#9BA4B2]">{t('cloud_banner_desc')}</span>
      </div>
      <button
        type="button"
        onClick={onSignIn}
        className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer shrink-0"
        style={{ backgroundColor: accentColor }}
      >
        {t('cloud_signin_google')}
      </button>
    </div>
  );
}
