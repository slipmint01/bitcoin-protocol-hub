import { useCallback, useEffect, useState } from 'react';
import { LESSON_CHAPTERS } from '@/src/data/lessons/chapters';
import type { ChapterId, CourseProgressState } from '@/src/types/lesson';

const STORAGE_KEY = 'sound-ledger-progress-v1';

const VALID_CHAPTER_IDS = new Set<ChapterId>(LESSON_CHAPTERS.map((ch) => ch.id));

const DEFAULT_STATE: CourseProgressState = {
  completedChapters: [],
  lastChapterId: 'genesis-block',
  quizAnswers: {},
  askPanelEnabled: false,
};

function loadInitialProgress(): CourseProgressState {
  if (typeof window === 'undefined') {
    return DEFAULT_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<CourseProgressState>;

    const completedChapters = Array.isArray(parsed.completedChapters)
      ? parsed.completedChapters.filter((id): id is ChapterId =>
          VALID_CHAPTER_IDS.has(id as ChapterId),
        )
      : [];

    const lastChapterId = VALID_CHAPTER_IDS.has(parsed.lastChapterId as ChapterId)
      ? (parsed.lastChapterId as ChapterId)
      : DEFAULT_STATE.lastChapterId;

    const quizAnswers: Record<string, number> = {};
    if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object') {
      for (const [k, v] of Object.entries(parsed.quizAnswers)) {
        if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3) {
          quizAnswers[k] = v;
        }
      }
    }

    const askPanelEnabled =
      typeof parsed.askPanelEnabled === 'boolean' ? parsed.askPanelEnabled : false;

    return {
      completedChapters: Array.from(new Set(completedChapters)),
      lastChapterId,
      quizAnswers,
      askPanelEnabled,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useCourseProgress() {
  const [state, setState] = useState<CourseProgressState>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [state]);

  const setActiveChapter = useCallback((chapterId: ChapterId) => {
    setState((prev) => ({
      ...prev,
      lastChapterId: chapterId,
    }));
  }, []);

  const toggleChapterCompleted = useCallback((chapterId: ChapterId) => {
    setState((prev) => {
      const exists = prev.completedChapters.includes(chapterId);
      const completedChapters = exists
        ? prev.completedChapters.filter((id) => id !== chapterId)
        : [...prev.completedChapters, chapterId];
      return {
        ...prev,
        completedChapters,
      };
    });
  }, []);

  const markChapterCompleted = useCallback((chapterId: ChapterId) => {
    setState((prev) => {
      if (prev.completedChapters.includes(chapterId)) {
        return prev;
      }
      return {
        ...prev,
        completedChapters: [...prev.completedChapters, chapterId],
      };
    });
  }, []);

  const setQuizAnswer = useCallback((questionId: string, optionIndex: number) => {
    setState((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [questionId]: optionIndex,
      },
    }));
  }, []);

  const resetQuiz = useCallback(() => {
    setState((prev) => ({
      ...prev,
      quizAnswers: {},
    }));
  }, []);

  const setAskPanelEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      askPanelEnabled: enabled,
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    progress: state,
    setActiveChapter,
    toggleChapterCompleted,
    markChapterCompleted,
    setQuizAnswer,
    resetQuiz,
    setAskPanelEnabled,
    resetAllProgress,
  };
}
