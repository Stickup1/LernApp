import { LearningWord, VocabWord } from '../types/vocab';

export const expandWordMeanings = (word: VocabWord): LearningWord[] => {
  const { meanings = [], ...primaryMeaning } = word;

  return [
    {
      ...primaryMeaning,
    },
    ...meanings
      .filter(meaning => meaning.de.trim())
      .map(meaning => ({
        ...primaryMeaning,
        id: `${word.id}::${meaning.id}`,
        de: meaning.de,
        exampleEn: meaning.exampleEn,
        exampleDe: meaning.exampleDe,
        box: meaning.box ?? word.box,
        lastPracticed: meaning.lastPracticed,
        correctCount: meaning.correctCount ?? 0,
        incorrectCount: meaning.incorrectCount ?? 0,
      })),
  ];
};

const REVIEW_INTERVAL_DAYS = [0, 1, 3, 7, 14];
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const getDueWords = (words: VocabWord[], now = new Date()): VocabWord[] => {
  return words
    .filter(word => {
      if (!word.lastPracticed) return true;

      const lastPracticed = Date.parse(word.lastPracticed);
      if (Number.isNaN(lastPracticed)) return true;

      const box = Math.max(1, Math.min(5, word.box || 1));
      const interval = REVIEW_INTERVAL_DAYS[box - 1];
      return now.getTime() - lastPracticed >= interval * DAY_IN_MS;
    })
    .sort((left, right) => {
      const boxDifference = (left.box || 1) - (right.box || 1);
      if (boxDifference !== 0) return boxDifference;
      const leftTime = Date.parse(left.lastPracticed || '');
      const rightTime = Date.parse(right.lastPracticed || '');
      const safeLeftTime = Number.isNaN(leftTime) ? 0 : leftTime;
      const safeRightTime = Number.isNaN(rightTime) ? 0 : rightTime;
      return safeLeftTime - safeRightTime;
    });
};