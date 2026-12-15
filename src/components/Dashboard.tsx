import React from 'react';
import { VocabUnit, UserProgress, LearningMode, LearnerProfile } from '../types/vocab';
import { Sparkles, Swords, PlusCircle, UserPlus, Trophy, Flame, BookOpen, Brain } from 'lucide-react';
import { expandWordMeanings } from '../services/vocabulary';
import { HERO_STAGES } from '../data/heroStages';

interface DashboardProps {
  units: VocabUnit[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
  progress: UserProgress;
  profiles?: LearnerProfile[];
  activeProfileId?: string;
  onSelectProfile?: (profileId: string) => void;
  onCreateProfile?: () => void;
  onStartMode: (mode: LearningMode) => void;
  dueWordCount: number;
}

export const Dashboard: React.FC<DashboardProps> = ({
  units,
  selectedUnitId,
  onSelectUnit,
  progress,
  profiles = [],
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onStartMode,
  dueWordCount,
}) => {
  const currentUnit = units.find(u => u.id === selectedUnitId) || units[0];
  const selectedWords = selectedUnitId === 'all'
    ? units.flatMap(u => u.words)
    : currentUnit?.words || [];
  const allWords = selectedWords
    .filter(word => word.isActive !== false)
    .flatMap(expandWordMeanings);

  // Calculate Leitner Box stats
  const boxCounts = [0, 0, 0, 0, 0];
  allWords.forEach(w => {
    const boxIdx = Math.max(0, Math.min(4, (w.box || 1) - 1));
    boxCounts[boxIdx]++;
  });

  const masteredCount = boxCounts[4]; // Box 5
  const masteryPercent = allWords.length > 0 
    ? Math.round((masteredCount / allWords.length) * 100) 
    : 0;
  const todayGoal = 20;
  const todayProgressPercent = Math.min(100, Math.round((progress.wordsPracticedToday / todayGoal) * 100));
  const nextMilestoneText = progress.wordsPracticedToday >= todayGoal
    ? 'Tagesziel erreicht!'
    : `${Math.max(0, todayGoal - progress.wordsPracticedToday)} Wörter bis zum Tagesziel`;

  const currentStageIndex = Math.max(
    0,
    HERO_STAGES.filter(stage => stage.level <= progress.level).length - 1,
  );
  const currentStage = HERO_STAGES[currentStageIndex];
  const nextRewardStage = HERO_STAGES[currentStageIndex + 1];
  const levelsInStage = nextRewardStage ? nextRewardStage.level - currentStage.level : 1;
  const stageProgressIndex = nextRewardStage
    ? Math.max(1, Math.min(levelsInStage, progress.level - currentStage.level + 1))
    : 1;
  const stageProgressPercent = nextRewardStage
    ? Math.round((stageProgressIndex / levelsInStage) * 100)
    : 100;
  const levelsToNextStage = nextRewardStage ? nextRewardStage.level - progress.level : 0;
  const stageBadges = HERO_STAGES.map((stage, index) => ({
    ...stage,
    unlocked: progress.level >= stage.level,
    isCurrent: index === currentStageIndex,
  }));
  const isNewStageUnlock = currentStage.level > 1 && progress.level === currentStage.level;
  const rewardHeadline = !nextRewardStage
    ? 'Alle Auszeichnungen gesammelt!'
    : isNewStageUnlock
      ? `Neue Auszeichnung freigeschaltet: ${currentStage.name}`
      : `Aktuelle Auszeichnung: ${currentStage.name}`;
  const nextRewardText = !nextRewardStage
    ? 'Alle Heldenstufen erreicht'
    : `Nächstes Ziel: ${nextRewardStage.name}`;

  const profilePalettes = {
    indigo: { card: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)', badge: '#eef2ff', badgeText: '#312e81', accent: '#4f46e5' },
    amber: { card: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)', badge: '#fffbeb', badgeText: '#92400e', accent: '#f59e0b' },
    emerald: { card: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', badge: '#ecfdf5', badgeText: '#065f46', accent: '#10b981' },
    rose: { card: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)', badge: '#fff1f2', badgeText: '#9f1239', accent: '#f43f5e' },
    sky: { card: 'linear-gradient(135deg, #f0f9ff 0%, #dbeafe 100%)', badge: '#f0f9ff', badgeText: '#0f766e', accent: '#0ea5e9' },
    violet: { card: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)', badge: '#f5f3ff', badgeText: '#5b21b6', accent: '#8b5cf6' },
  } as const;

  const familyStats = profiles.map(profile => {
    const profileWords = profile.units
      .flatMap(unit => unit.words)
      .filter(word => word.isActive !== false)
      .flatMap(expandWordMeanings);
    const mastery = profileWords.length > 0
      ? Math.round((profileWords.filter(word => (word.box || 1) >= 5).length / profileWords.length) * 100)
      : 0;

    return {
      ...profile,
      totalWords: profileWords.length,
      mastery,
      streak: profile.progress.streakDays,
      xp: profile.progress.xp,
      monsters: profile.progress.monsterDefeatedCount,
      palette: profilePalettes[profile.accentColor ?? 'indigo'],
    };
  });

  const totalFamilyXp = familyStats.reduce((sum, profile) => sum + profile.xp, 0);
  const totalFamilyWords = familyStats.reduce((sum, profile) => sum + profile.totalWords, 0);
  const bestStreak = familyStats.reduce((max, profile) => Math.max(max, profile.streak), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white p-5 sm:p-6 shadow-[0_24px_60px_rgba(79,70,229,0.22)]">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-amber-300/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold text-indigo-100 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Englisch-Training</span>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-indigo-100">
                <span>{currentStage.icon}</span>
                <span>Heldenstufe {currentStageIndex + 1}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mt-2">
                {currentStage.name}
              </h1>
              <p className="text-indigo-100 text-sm mt-1 leading-relaxed">
                {nextMilestoneText}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 min-w-[260px]">
            <div className="rounded-2xl bg-slate-950/10 p-3 border border-white/10 text-center">
              <div className="text-xl font-black text-amber-300">{progress.xp}</div>
              <div className="text-[10px] text-indigo-100 font-semibold mt-1 uppercase tracking-wide">XP</div>
            </div>
            <div className="rounded-2xl bg-slate-950/10 p-3 border border-white/10 text-center">
              <div className="text-xl font-black text-emerald-300">{masteryPercent}%</div>
              <div className="text-[10px] text-indigo-100 font-semibold mt-1 uppercase tracking-wide">Fortschritt</div>
            </div>
            <div className="rounded-2xl bg-slate-950/10 p-3 border border-white/10 text-center">
              <div className="text-xl font-black text-pink-300">{progress.monsterDefeatedCount}</div>
              <div className="text-[10px] text-indigo-100 font-semibold mt-1 uppercase tracking-wide">Monster</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-5 space-y-3">
          <div className="rounded-2xl bg-white/10 border border-white/10 p-3 backdrop-blur-sm">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-indigo-100 font-bold">
              <span>Heute</span>
              <span>{progress.wordsPracticedToday}/{todayGoal}</span>
            </div>
            <div
              role="progressbar"
              aria-label="Heutiges Lernziel"
              aria-valuenow={Math.min(progress.wordsPracticedToday, todayGoal)}
              aria-valuemin={0}
              aria-valuemax={todayGoal}
              className="mt-2 h-2.5 bg-white/10 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-r from-amber-300 via-orange-300 to-emerald-300 rounded-full transition-all duration-500"
                style={{ width: `${todayProgressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartMode('review')}
            disabled={dueWordCount === 0}
            className="w-full rounded-2xl bg-white p-4 text-left text-indigo-950 shadow-md transition-colors hover:bg-indigo-50 disabled:cursor-default disabled:bg-white/70 disabled:text-slate-500"
          >
            <span className="block text-sm font-black">Deine Wiederholung</span>
            <span className="mt-1 block text-xs font-semibold">
              {dueWordCount > 0
                ? `${Math.min(dueWordCount, 10)} Vokabeln sind jetzt fällig.`
                : 'Alles aktuell – später gibt es wieder etwas zu wiederholen.'}
            </span>
            <span className="mt-2 block text-xs font-black text-indigo-700">
              {dueWordCount > 0 ? 'Kurze Runde starten →' : 'Heute nichts fällig'}
            </span>
          </button>

          <div className="rounded-2xl bg-white/10 border border-white/10 p-3 backdrop-blur-sm">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-indigo-100 font-bold">
              <span>Heldenfortschritt</span>
              <span>
                {nextRewardStage
                  ? `${stageProgressIndex}/${levelsInStage} Level`
                  : 'Alle Heldenstufen erreicht'}
              </span>
            </div>
            <div className="mt-2 h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-300 via-orange-300 to-emerald-300 rounded-full transition-all duration-500"
                style={{ width: `${stageProgressPercent}%` }}
              />
            </div>
            <div className="mt-2 text-sm font-semibold text-amber-100">
              {nextRewardStage
                ? `${levelsToNextStage} Level bis zur nächsten Heldenstufe`
                : 'Alle Badges gesammelt – weiterlernen und XP sammeln!'}
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="rounded-2xl bg-white/10 border border-white/10 p-3 backdrop-blur-sm flex-1">
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-indigo-100">
              {isNewStageUnlock ? 'Neue Auszeichnung' : 'Dein Heldenabzeichen'}
            </div>
            <div className="mt-2 text-lg font-black text-white">{rewardHeadline}</div>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-amber-300 to-orange-300 text-slate-900 p-3 shadow-lg shadow-amber-500/20 min-w-[220px]">
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-700">Belohnung</div>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 text-2xl shadow-sm">
                {currentStage.icon}
              </div>
              <div>
                <div className="text-sm font-black">{currentStage.name}</div>
                <div className="text-[11px] font-semibold text-slate-700">Level {progress.level}</div>
                <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-700">{nextRewardText}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-5 pt-4 border-t border-white/15">
          <div className="flex items-center justify-between text-[11px] font-semibold mb-2 text-indigo-100">
            <span>Leitner-Fortschritt</span>
            <span>Fach 5: {masteredCount}</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {boxCounts.map((count, idx) => (
              <div key={idx} className="bg-black/20 rounded-xl p-2 text-center border border-white/10">
                <div className="text-[10px] font-medium text-indigo-200">{idx + 1}</div>
                <div className="text-sm font-black text-white">{count}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 mt-5">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.18em] text-indigo-100 mb-2">
            <span>Badges</span>
            <span>{currentStageIndex + 1}/{HERO_STAGES.length}</span>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {stageBadges.map((badge) => (
              <div
                key={badge.name}
                title={`${badge.name} – freigeschaltet ab Level ${badge.level}`}
                aria-label={`${badge.name}, ${badge.unlocked ? 'freigeschaltet' : `ab Level ${badge.level}`}`}
                role="img"
                className={`rounded-2xl border p-2 text-center transition-all ${
                  badge.unlocked
                    ? 'border-white/20 bg-white/10 text-white shadow-sm'
                    : 'border-white/10 bg-slate-950/10 text-indigo-200/70'
                } ${badge.isCurrent ? 'ring-2 ring-amber-300/70' : ''}`}
              >
                <div className="text-xl">{badge.icon}</div>
                <div className="mt-1 text-[9px] font-black uppercase tracking-wide">{badge.level}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {profiles.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <span>👨‍👩‍👧‍👦</span>
                <span>Familien-Übersicht</span>
              </h2>
              <p className="text-sm text-slate-500">Wichtige Kennzahlen für die Eltern</p>
            </div>

            {onCreateProfile && (
              <button
                type="button"
                onClick={onCreateProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
              >
                <UserPlus className="w-4 h-4" />
                <span>Profil hinzufügen</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wide">
                <UserPlus className="w-4 h-4 text-indigo-600" />
                <span>Profile</span>
              </div>
              <div className="mt-2 text-2xl font-black text-slate-800">{familyStats.length}</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wide">
                <Trophy className="w-4 h-4 text-amber-600" />
                <span>XP</span>
              </div>
              <div className="mt-2 text-2xl font-black text-slate-800">{totalFamilyXp}</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wide">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Streak</span>
              </div>
              <div className="mt-2 text-2xl font-black text-slate-800">{bestStreak}</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wide">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Wörter</span>
              </div>
              <div className="mt-2 text-2xl font-black text-slate-800">{totalFamilyWords}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {familyStats.map(profile => (
              <button
                key={profile.id}
                type="button"
                onClick={() => onSelectProfile?.(profile.id)}
                aria-label={`Profil ${profile.name} auswählen`}
                aria-pressed={activeProfileId === profile.id}
                className="text-left rounded-3xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
                style={{
                  borderColor: activeProfileId === profile.id ? profile.palette.accent : '#e2e8f0',
                  background: profile.palette.card,
                  boxShadow: activeProfileId === profile.id ? `0 0 0 2px ${profile.palette.accent}22` : 'none',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shadow-md"
                      style={{
                        background: `linear-gradient(135deg, ${profile.palette.accent} 0%, #ffffff 100%)`,
                        color: '#ffffff',
                      }}
                    >
                      {profile.avatar || '⭐'}
                    </div>
                    <div>
                      <div className="font-black text-slate-800">{profile.name}</div>
                      <div className="text-xs text-slate-500">Level {profile.progress.level}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold" style={{ color: profile.palette.badgeText }}>{profile.xp} XP</div>
                    <div className="text-xs text-slate-500">{profile.mastery}%</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em]"
                    style={{ background: profile.palette.badge, color: profile.palette.badgeText }}
                  >
                    {activeProfileId === profile.id ? 'Aktiv' : 'Profil'}
                  </span>

                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    {profile.mastery}%
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-slate-600">
                  <div className="bg-white/70 rounded-xl px-2 py-2 border border-white/60">
                    <div className="text-slate-500">Streak</div>
                    <div className="text-sm font-black text-slate-800">{profile.streak}</div>
                  </div>
                  <div className="bg-white/70 rounded-xl px-2 py-2 border border-white/60">
                    <div className="text-slate-500">Wörter</div>
                    <div className="text-sm font-black text-slate-800">{profile.totalWords}</div>
                  </div>
                  <div className="bg-white/70 rounded-xl px-2 py-2 border border-white/60">
                    <div className="text-slate-500">Monster</div>
                    <div className="text-sm font-black text-slate-800">{profile.monsters}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Unit Selector & Modes or Empty State */}
      {units.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-dashed border-indigo-200 text-center space-y-5 shadow-xs">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-4xl shadow-inner">
            📚
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-2xl font-black text-slate-800">
              Bereite deine erste Lernrunde vor
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              <strong>1.</strong> Lege eine Unit an, zum Beispiel <em>My School</em>. <strong>2.</strong> Füge Wörter einzeln hinzu oder importiere eine Liste. <strong>3.</strong> Schalte die Wörter frei – danach kannst du direkt mit Karteikarten, Quiz oder Schreibübungen starten.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onStartMode('manager')}
              className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-indigo-200 inline-flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
            >
              <PlusCircle className="w-5 h-5" /> Erste Unit anlegen & Vokabeln eintragen
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Unit Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <span>📚</span>
                <span>Wähle deine Lerneinheit (Unit)</span>
              </h2>
              <button
                type="button"
                onClick={() => onStartMode('manager')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Unit anlegen / Vokabeln verwalten</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {/* Option: All Units */}
              <button
                type="button"
                onClick={() => onSelectUnit('all')}
                className={`p-4 rounded-2xl border text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 ${
                  selectedUnitId === 'all'
                    ? 'bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-400/20'
                    : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">🌟</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    {units.flatMap(u => u.words).filter(word => word.isActive !== false).flatMap(expandWordMeanings).length} Bedeutungen
                  </span>
                </div>
                <div className="font-extrabold text-slate-800 mt-2">Alle Units zusammen</div>
                <div className="text-xs text-slate-500 mt-0.5">Große Gesamtwiederholung</div>
              </button>

              {/* Individual Units */}
              {units.map((unit) => {
                const isSelected = selectedUnitId === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => onSelectUnit(unit.id)}
                    aria-pressed={isSelected}
                    className={`p-4 rounded-2xl border text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-400/20'
                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{unit.icon}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {unit.words.filter(word => word.isActive !== false).flatMap(expandWordMeanings).length} Bedeutungen
                      </span>
                    </div>
                    <div className="font-extrabold text-slate-800 mt-2 truncate">{unit.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">{unit.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Warning if selected unit has no words */}
          {allWords.length === 0 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-sm font-semibold flex items-center justify-between">
              <span>Diese Unit hat noch keine Vokabeln eingetragen.</span>
              <button
                type="button"
                onClick={() => onStartMode('manager')}
                className="px-3 py-1 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
              >
                Vokabeln hinzufügen
              </button>
            </div>
          )}

          {/* Learning Modes / Game Modes */}
          <div className="space-y-4">
            <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <span>🎮</span>
              <span>Wähle deinen Trainings-Modus</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Flashcards */}
          <button
            type="button"
            onClick={() => onStartMode('flashcards')}
            className="group w-full text-left bg-white rounded-3xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-2xl mb-4 group-hover:scale-110 transition-transform">
                🗂️
              </div>
              <h3 className="font-black text-lg text-slate-800 group-hover:text-indigo-600 transition-colors">
                Karteikarten
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Übersetze Wörter selbst, höre die Aussprache und übe im 5-Fächer-System.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-700">
              <span>XP je nach Hilfen</span>
              <span className="group-hover:translate-x-1 transition-transform">Starten →</span>
            </div>
          </button>

          {/* 2. Vocabulary Memory */}
          <button
            type="button"
            onClick={() => onStartMode('memory')}
            className="group w-full text-left bg-white rounded-3xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-2xl mb-4 group-hover:scale-110 transition-transform">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="font-black text-lg text-slate-800 group-hover:text-indigo-600 transition-colors">
                Vokabel-Memory
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Finde passende englische und deutsche Kartenpaare. Englische Karten sprechen das Wort beim Aufdecken aus.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-700">
              <span>Bis zu 6 Paare · 10 XP je Treffer</span>
              <span className="group-hover:translate-x-1 transition-transform">Starten →</span>
            </div>
          </button>

          {/* Quiz Mode */}
          <button
            type="button"
            onClick={() => onStartMode('quiz')}
            className="group w-full text-left bg-white rounded-3xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-2xl mb-4 group-hover:scale-110 transition-transform">
                ❓
              </div>
              <h3 className="font-black text-lg text-slate-800 group-hover:text-indigo-600 transition-colors">
                Vokabel-Quiz
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Wähle die passende Übersetzung und sammle Bonuspunkte für richtige Antworten in Folge.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-violet-700">
              <span>Mit Streak-Bonus</span>
              <span className="group-hover:translate-x-1 transition-transform">Starten →</span>
            </div>
          </button>

          {/* 3. Scramble Mode */}
          <button
            type="button"
            onClick={() => onStartMode('scramble')}
            className="group w-full text-left bg-white rounded-3xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-2xl mb-4 group-hover:scale-110 transition-transform">
                🧩
              </div>
              <h3 className="font-black text-lg text-slate-800 group-hover:text-indigo-600 transition-colors">
                Buchstabensalat
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Setze das englische Wort Buchstabe für Buchstabe zusammen. Perfekt für Touch & iPad!
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
              <span>+15 XP pro Wort</span>
              <span className="group-hover:translate-x-1 transition-transform">Starten →</span>
            </div>
          </button>

          {/* 4. Writing Mode */}
          <button
            type="button"
            onClick={() => onStartMode('writing')}
            className="group w-full text-left bg-white rounded-3xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-2xl mb-4 group-hover:scale-110 transition-transform">
                ✍️
              </div>
              <h3 className="font-black text-lg text-slate-800 group-hover:text-indigo-600 transition-colors">
                Schreib-Trainer
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Tippe das Wort selbst ein. Ideal als Vorbereitung für Schulaufgaben und Tests.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-cyan-700">
              <span>XP mit optionalen Hinweisen</span>
              <span className="group-hover:translate-x-1 transition-transform">Starten →</span>
            </div>
          </button>

          {/* 5. Boss Fight: Monster Quest */}
          <button
            type="button"
            onClick={() => onStartMode('monster')}
            className="group w-full text-left bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 text-white rounded-3xl p-5 shadow-[0_18px_35px_rgba(236,72,153,0.28)] hover:-translate-y-1 hover:shadow-[0_20px_42px_rgba(168,85,247,0.30)] transition-all duration-200 flex flex-col justify-between md:col-span-2 lg:col-span-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-3xl">👾</span>
                <span className="text-xs font-extrabold px-3 py-1 bg-white/20 backdrop-blur-md rounded-full">
                  Bosskampf-Modus 🔥
                </span>
              </div>
              <h3 className="font-black text-xl mt-3">
                Monster-Quest: Besiege den Vokabel-Dämon!
              </h3>
              <p className="text-pink-100 text-xs mt-1 max-w-lg">
                Jede richtige Vokabel landet einen mächtigen Treffer beim Monster! Besiege es, bevor deine eigenen Herzen aufgebraucht sind.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs font-bold text-white">
              <span>+60 XP beim Sieg</span>
              <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                In den Kampf ziehen <Swords className="w-4 h-4" />
              </span>
            </div>
          </button>
          </div>
        </div>
    </>
  )}
</div>
);
};
