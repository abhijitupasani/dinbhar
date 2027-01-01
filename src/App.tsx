import { useEffect, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import { useDinbharStore } from './store/useDinbharStore';
import { WorldCanvas } from './components/WorldCanvas';
import { SummaryRingsCard } from './components/SummaryRingsCard';
import { WaterCard } from './components/WaterCard';
import { PlannerCard } from './components/PlannerCard';
import { FoodCard } from './components/FoodCard';
import { GoalsCard } from './components/GoalsCard';
import { ReadingCard } from './components/ReadingCard';
import { HabitsCard } from './components/HabitsCard';
import { FocusCard } from './components/FocusCard';
import { SleepMoodCard } from './components/SleepMoodCard';
import { WorkoutCard } from './components/WorkoutCard';
import { ExpenseCard } from './components/ExpenseCard';
import { JournalCard } from './components/JournalCard';
import { ProgressionCard } from './components/ProgressionCard';
import { SettingsBackupCard } from './components/SettingsBackupCard';
import { OnboardingModal } from './components/OnboardingModal';
import { ParticleBurstProvider } from './components/ui/ParticleBurst';
import { computeGamification, computeWeeklyWrapped } from './utils/gamification';
import { WORLD_THEMES, resolveEffectiveWeather } from './components/world/worldThemes';
import { stopAmbientSound, syncAmbientSound } from './utils/soundEngine';

export function App() {
  const prefersReduced = useReducedMotion() ?? false;
  const [previewBloom, setPreviewBloom] = useState(false);

  const {
    state,
    selectedDate,
    setSelectedDate,
    currentDay,
    historyDaysCount,
    addTask,
    toggleTask,
    deleteTask,
    reorderTasks,
    adjustWater,
    setWaterGoal,
    addFood,
    deleteFood,
    setCalorieTarget,
    setWorldTheme,
    setWeatherMode,
    toggleSound,
    toggleLowPower,
    completeOnboarding,
    restoreFullState,
    addGoal,
    stepGoalProgress,
    deleteGoal,
    toggleSaveQuote,
    addBook,
    setBookStatus,
    deleteBook,
    addHabit,
    toggleHabit,
    deleteHabit,
    addFocusMinutes,
    setSleep,
    setMood,
    addWorkout,
    deleteWorkout,
    addExpense,
    deleteExpense,
    setJournalText,
    addJournalPhoto,
    removeJournalPhoto,
  } = useDinbharStore();

  const waterRatio = Math.min(1, currentDay.waterMl / Math.max(1, state.settings.waterGoalMl));
  const avgGoalPct =
    state.goals.length === 0
      ? 0
      : state.goals.reduce((sum, g) => sum + g.progress, 0) / state.goals.length;
  const goalRatio = Math.min(1, avgGoalPct / 100);
  const tasksDone = currentDay.tasks.filter((t) => t.completed).length;
  const totalKcal = currentDay.foods.reduce((sum, f) => sum + f.kcal, 0);
  const gamification = computeGamification(state);
  const weeklyWrapped = computeWeeklyWrapped(state, selectedDate);

  const [showOnboardingOverride, setShowOnboardingOverride] = useState(false);

  const soundEnabled = Boolean(state.settings.soundEnabled);
  const lowPowerMode = Boolean(state.settings.lowPowerMode);
  const effectiveWeather = resolveEffectiveWeather(
    state.settings.weatherMode,
    state.settings.worldTheme
  );

  useEffect(() => {
    syncAmbientSound(soundEnabled, effectiveWeather === 'rain' || effectiveWeather === 'lightning');
    return () => stopAmbientSound();
  }, [soundEnabled, effectiveWeather]);

  return (
    <MotionConfig reducedMotion="user">
      <ParticleBurstProvider reducedMotion={prefersReduced} soundEnabled={soundEnabled}>
        <div className="relative min-h-screen overflow-x-clip bg-[#080716] text-slate-100">
          {/* Ambient background gradients */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-600/18 blur-[120px]" />
            <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-pink-500/14 blur-[130px]" />
            <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-cyan-500/12 blur-[130px]" />
          </div>

          <main className="relative mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
              {/* Left Column: World + Journal, Reading, Sleep & Mood, Preferences */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                <WorldCanvas
                  waterRatio={waterRatio}
                  goalRatio={goalRatio}
                  tasks={currentDay.tasks}
                  previewBloom={previewBloom}
                  onTogglePreview={() => setPreviewBloom((v) => !v)}
                  worldTheme={state.settings.worldTheme}
                  onSelectWorld={setWorldTheme}
                  weatherMode={state.settings.weatherMode}
                  onSelectWeather={setWeatherMode}
                  mood={currentDay.mood}
                  historyDaysCount={historyDaysCount}
                  userLevel={gamification.level}
                  lowPowerMode={lowPowerMode}
                  reducedMotion={prefersReduced}
                />

                <JournalCard
                  journal={currentDay.journal}
                  onChangeText={setJournalText}
                  onAddPhoto={addJournalPhoto}
                  onRemovePhoto={removeJournalPhoto}
                  reducedMotion={prefersReduced}
                />

                <ReadingCard
                  savedQuoteIds={state.savedQuoteIds}
                  books={state.books}
                  onToggleSaveQuote={toggleSaveQuote}
                  onAddBook={addBook}
                  onSetBookStatus={setBookStatus}
                  onDeleteBook={deleteBook}
                  reducedMotion={prefersReduced}
                />

                <SleepMoodCard
                  sleep={currentDay.sleep}
                  mood={currentDay.mood}
                  onSetSleep={setSleep}
                  onSetMood={setMood}
                  reducedMotion={prefersReduced}
                />

                <SettingsBackupCard
                  state={state}
                  soundEnabled={soundEnabled}
                  lowPowerMode={lowPowerMode}
                  onToggleSound={toggleSound}
                  onToggleLowPower={toggleLowPower}
                  onRestoreState={restoreFullState}
                  onShowOnboarding={() => setShowOnboardingOverride(true)}
                  reducedMotion={prefersReduced}
                />
              </div>

              {/* Right Column: Two-column card grid */}
              <div className="grid grid-cols-1 content-start gap-5 md:grid-cols-2 lg:col-span-7">
                <SummaryRingsCard
                  waterMl={currentDay.waterMl}
                  waterGoalMl={state.settings.waterGoalMl}
                  tasksDone={tasksDone}
                  tasksTotal={currentDay.tasks.length}
                  kcal={totalKcal}
                  kcalTarget={state.settings.calorieTarget}
                  avgGoalPct={avgGoalPct}
                  historyDaysCount={historyDaysCount}
                  reducedMotion={prefersReduced}
                />

                <WaterCard
                  waterMl={currentDay.waterMl}
                  waterGoalMl={state.settings.waterGoalMl}
                  onAdjustWater={adjustWater}
                  onSetGoal={setWaterGoal}
                  reducedMotion={prefersReduced}
                />

                <PlannerCard
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  tasks={currentDay.tasks}
                  onAddTask={addTask}
                  onToggleTask={toggleTask}
                  onDeleteTask={deleteTask}
                  onReorderTasks={reorderTasks}
                  reducedMotion={prefersReduced}
                />

                <FoodCard
                  foods={currentDay.foods}
                  calorieTarget={state.settings.calorieTarget}
                  onAddFood={addFood}
                  onDeleteFood={deleteFood}
                  onSetTarget={setCalorieTarget}
                  reducedMotion={prefersReduced}
                />

                <GoalsCard
                  goals={state.goals}
                  onAddGoal={addGoal}
                  onStepGoal={stepGoalProgress}
                  onDeleteGoal={deleteGoal}
                  reducedMotion={prefersReduced}
                />

                <FocusCard
                  focusMinutesToday={currentDay.focusMinutes ?? 0}
                  onCompleteSession={addFocusMinutes}
                  reducedMotion={prefersReduced}
                />

                <WorkoutCard
                  workouts={currentDay.workouts ?? []}
                  onAddWorkout={addWorkout}
                  onDeleteWorkout={deleteWorkout}
                  reducedMotion={prefersReduced}
                />

                <ExpenseCard
                  expenses={currentDay.expenses ?? []}
                  onAddExpense={addExpense}
                  onDeleteExpense={deleteExpense}
                  reducedMotion={prefersReduced}
                />

                <HabitsCard
                  habits={state.habits}
                  selectedDate={selectedDate}
                  onAddHabit={addHabit}
                  onToggleHabit={toggleHabit}
                  onDeleteHabit={deleteHabit}
                  reducedMotion={prefersReduced}
                />

                <ProgressionCard
                  stats={gamification}
                  weekly={weeklyWrapped}
                  worldLabel={WORLD_THEMES[state.settings.worldTheme].label}
                  reducedMotion={prefersReduced}
                />
              </div>
            </div>
          </main>

          <OnboardingModal
            open={!state.settings.onboarded || showOnboardingOverride}
            onComplete={() => {
              completeOnboarding();
              setShowOnboardingOverride(false);
            }}
            reducedMotion={prefersReduced}
          />
        </div>
      </ParticleBurstProvider>
    </MotionConfig>
  );
}

export default App;
