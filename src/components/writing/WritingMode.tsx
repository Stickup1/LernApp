import React, { useState, useRef, useEffect } from 'react';
import { EnglishAccent, VocabWord } from '../../types/vocab';
import { ArrowLeft, Check, Sparkles, Volume2, HelpCircle, Eye, Mic, MicOff } from 'lucide-react';
import { isPronunciationCheckSupported, speakEnglish, startPronunciationCheck } from '../../services/speech';
import { playSound } from '../../services/audio';
import { triggerConfetti } from '../../services/confetti';
import { shuffleItems } from '../../services/random';

interface WritingModeProps {
  words: VocabWord[];
  soundEnabled: boolean;
  voiceAccent: EnglishAccent;
  onUpdateWordBox: (wordId: string, newBox: number, isCorrect: boolean) => void;
  onAddXp: (amount: number) => void;
  onExit: () => void;
}

export const WritingMode: React.FC<WritingModeProps> = ({
  words,
  soundEnabled,
  voiceAccent,
  onUpdateWordBox,
  onAddXp,
  onExit,
}) => {
  const [sessionWords] = useState(() => shuffleItems(words));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hintLevel, setHintLevel] = useState(0); // 0 = none, 1 = first letter, 2 = first 2 letters
  const [finished, setFinished] = useState(false);
  const [totalXpEarned, setTotalXpEarned] = useState(0);
  const [hasRetried, setHasRetried] = useState(false);
  const [missRecorded, setMissRecorded] = useState(false);
  const [pronunciationFeedback, setPronunciationFeedback] = useState('');
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);

  const currentWord = sessionWords[currentIndex];

  const resetCurrentWord = () => {
    stopListeningRef.current?.();
    stopListeningRef.current = null;
    setInputVal('');
    setShowSolution(false);
    setFeedback('idle');
    setHintLevel(0);
    setHasRetried(false);
    setMissRecorded(false);
    setPronunciationFeedback('');
    setIsListening(false);
  };

  const advance = () => {
    if (currentIndex + 1 < sessionWords.length) {
      resetCurrentWord();
      setCurrentIndex(i => i + 1);
    } else {
      setFinished(true);
      triggerConfetti();
      playSound('victory', soundEnabled);
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex]);

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
    };
  }, []);

  if (!currentWord) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center">
        <div className="text-5xl mb-4">📭</div>
        <h2 className="text-xl font-bold text-slate-800">Keine Vokabeln vorhanden</h2>
        <p className="text-sm text-slate-500 mt-2">Bitte wähle eine Unit mit freigeschalteten Wörtern.</p>
        <button onClick={onExit} className="mt-6 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-2xl shadow-md hover:bg-indigo-700">
          Zurück
        </button>
      </div>
    );
  }

  const normalize = (str: string) => str.trim().toLowerCase().replace(/\s+/g, ' ');

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || feedback === 'correct' || showSolution) return;

    const userClean = normalize(inputVal);
    const targetClean = normalize(currentWord.en);

    if (userClean === targetClean) {
      setFeedback('correct');
      playSound('correct', soundEnabled);
      speakEnglish(currentWord.en, 0.9, voiceAccent);
      const earnedXp = hintLevel > 0 || hasRetried ? 10 : 20;
      setTotalXpEarned(total => total + earnedXp);
      onAddXp(earnedXp);
      onUpdateWordBox(currentWord.id, Math.min(5, (currentWord.box || 1) + 1), true);

      setTimeout(advance, 1200);
    } else {
      setFeedback('wrong');
      setHasRetried(true);
      playSound('wrong', soundEnabled);
    }
  };

  const handleRevealSolution = () => {
    setShowSolution(true);
    if (!missRecorded) {
      onUpdateWordBox(currentWord.id, 1, false);
      setMissRecorded(true);
    }
    speakEnglish(currentWord.en, 0.9, voiceAccent);
  };

  const handleShowHint = () => {
    setHintLevel(prev => Math.min(prev + 1, currentWord.en.length));
  };

  const handlePronunciationPractice = () => {
    if (isListening) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsListening(false);
      return;
    }

    speakEnglish(currentWord.en, 0.9, voiceAccent);
    if (!isPronunciationCheckSupported()) {
      setPronunciationFeedback('Die Sprachaufnahme wird in diesem Browser nicht unterstützt.');
      return;
    }

    setPronunciationFeedback('Bitte spreche das Wort laut nach...');
    setIsListening(true);
    stopListeningRef.current?.();
    stopListeningRef.current = startPronunciationCheck(
      currentWord.en,
      ({ matches }) => {
        setIsListening(false);
        setPronunciationFeedback(
          matches
            ? 'Sehr gut ausgesprochen!'
            : 'Fast! Höre noch einmal zu und versuche es erneut.'
        );
      },
      () => {
        setIsListening(false);
        setPronunciationFeedback('Bitte noch einmal deutlich sprechen.');
      },
      voiceAccent,
    );
  };

  if (finished) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-cyan-100 flex items-center justify-center text-4xl shadow-inner">
          ✍️
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800">Schreibtest bestanden!</h2>
          <p className="text-sm text-slate-500 mt-1">
            Hervorragend geübt. Deine Rechtschreibung wird immer besser!
          </p>
        </div>
        <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-2xl text-cyan-900 font-bold flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-600" />
          <span>+{totalXpEarned} XP erhalten!</span>
        </div>
        <button
          onClick={onExit}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md"
        >
          Zurück zur Übersicht
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onExit}
          className="text-slate-500 hover:text-slate-800 flex items-center gap-1.5 text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Beenden
        </button>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          Wort {currentIndex + 1} / {sessionWords.length}
        </span>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border-2 border-cyan-100 p-8 shadow-xl text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full">
          Übersetze ins Englische (Schreibweise zählt!)
        </span>
        <div className="text-3xl font-black text-slate-900 pt-2">
          {currentWord.de}
        </div>
        {currentWord.exampleDe && (
          <p className="text-sm text-slate-500 italic">{currentWord.exampleDe}</p>
        )}
      </div>

      {feedback !== 'idle' && (
        <p role="status" aria-live="polite" className="text-center text-sm font-bold text-slate-700">
          {feedback === 'correct'
            ? 'Richtig geschrieben!'
            : 'Noch nicht ganz. Prüfe die Schreibweise und versuche es noch einmal.'}
        </p>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={e => {
              setInputVal(e.target.value);
              if (feedback === 'wrong') setFeedback('idle');
            }}
            placeholder="Englisches Wort hier eintippen..."
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            disabled={showSolution || feedback === 'correct'}
            className={`w-full py-4 px-5 text-xl font-bold rounded-2xl border-2 outline-none transition-all ${
              feedback === 'correct'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                : feedback === 'wrong'
                ? 'bg-rose-50 border-rose-500 text-rose-800'
                : 'bg-white border-slate-300 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 text-slate-800'
            }`}
          />
          {feedback === 'correct' && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
          )}
        </div>

        {/* Hint Display */}
        {hintLevel > 0 && (
          <div className="text-center text-sm font-bold text-amber-600 bg-amber-50 py-2 rounded-xl border border-amber-200">
            Tipp: Beginnt mit „{currentWord.en.substring(0, hintLevel)}...“ ({currentWord.en.length} Zeichen)
          </div>
        )}

        {/* Solution reveal */}
        {showSolution && (
          <div className="space-y-3" role="status" aria-live="polite">
            <div className="text-center p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-indigo-900 font-bold text-base flex items-center justify-center gap-2">
              <span>Richtige Lösung: <strong>{currentWord.en}</strong></span>
              <button
                type="button"
                onClick={() => speakEnglish(currentWord.en, 0.9, voiceAccent)}
                aria-label={`Aussprache von ${currentWord.en} anhören`}
                className="p-1 hover:bg-indigo-100 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
              >
                <Volume2 className="w-4 h-4 text-indigo-600" />
              </button>
            </div>
            <button
              type="button"
              onClick={advance}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
            >
              Nächstes Wort →
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              speakEnglish(currentWord.en, 0.9, voiceAccent);
              setPronunciationFeedback('Höre gut zu und tippe das Wort anschließend ein.');
            }}
            className="flex-1 min-w-[150px] py-3 bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold rounded-2xl flex items-center justify-center gap-2"
          >
            <Volume2 className="w-4 h-4" /> Aussprache hören
          </button>

          {isPronunciationCheckSupported() && (
            <button
              type="button"
              onClick={handlePronunciationPractice}
              className="flex-1 min-w-[150px] py-3 bg-violet-100 hover:bg-violet-200 text-violet-800 font-bold rounded-2xl flex items-center justify-center gap-2"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? 'Stoppen' : 'Aussprache üben'}
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={showSolution || feedback === 'correct' || !inputVal.trim()}
            className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base rounded-2xl shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Überprüfen</span>
            <Check className="w-5 h-5" />
          </button>
        </div>
      </form>

      {pronunciationFeedback && (
        <div role="status" aria-live="polite" className="p-3 rounded-2xl border border-violet-200 bg-violet-50 text-sm font-bold text-violet-800">
          {pronunciationFeedback}
        </div>
      )}

      {/* Helpful Actions */}
      {!showSolution && (
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-2">
        <button
          type="button"
          onClick={handleShowHint}
          className="flex items-center gap-1.5 hover:text-amber-600 transition-colors"
        >
          <HelpCircle className="w-4 h-4" /> Tipp anfordern
        </button>

        <button
          type="button"
          onClick={handleRevealSolution}
          className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
        >
          <Eye className="w-4 h-4" /> Lösung aufdecken
        </button>
        </div>
      )}
    </div>
  );
};
