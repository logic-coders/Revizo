"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";

interface BookmarkContextType {
  bookmarks: Set<string>;
  toggleBookmark: (questionId: string) => void;
  isBookmarked: (questionId: string) => boolean;
  revisedTopics: Set<string>;
  markRevised: (topicKey: string) => void;
  isRevised: (topicKey: string) => boolean;
  revisedQuestions: Set<string>;
  toggleQuestionRevised: (questionId: string) => void;
  isQuestionRevised: (questionId: string) => boolean;
  setQuestionsRevised: (questionIds: string[], mark: boolean) => void;
  getProgressForSubject: (subjectSlug: string, totalTopics: number) => number;
  completedConcepts: Set<string>;
  toggleConceptCompleted: (conceptId: string) => void;
  isConceptCompleted: (conceptId: string) => boolean;
  setConceptsCompleted: (conceptIds: string[], mark: boolean) => void;
}

const BookmarkContext = createContext<BookmarkContextType>({
  bookmarks: new Set(),
  toggleBookmark: () => {},
  isBookmarked: () => false,
  revisedTopics: new Set(),
  markRevised: () => {},
  isRevised: () => false,
  revisedQuestions: new Set(),
  toggleQuestionRevised: () => {},
  isQuestionRevised: () => false,
  setQuestionsRevised: () => {},
  getProgressForSubject: () => 0,
  completedConcepts: new Set(),
  toggleConceptCompleted: () => {},
  isConceptCompleted: () => false,
  setConceptsCompleted: () => {},
});

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [revisedTopics, setRevisedTopics] = useState<Set<string>>(new Set());
  const [revisedQuestions, setRevisedQuestions] = useState<Set<string>>(new Set());
  const [completedConcepts, setCompletedConcepts] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const storedBookmarks = localStorage.getItem("revizo-bookmarks");
      if (storedBookmarks) {
        setBookmarks(new Set(JSON.parse(storedBookmarks)));
      }
      const storedRevised = localStorage.getItem("revizo-revised");
      if (storedRevised) {
        setRevisedTopics(new Set(JSON.parse(storedRevised)));
      }
      const storedRevisedQuestions = localStorage.getItem("revizo-revised-questions");
      if (storedRevisedQuestions) {
        setRevisedQuestions(new Set(JSON.parse(storedRevisedQuestions)));
      }
      const storedCompletedConcepts = localStorage.getItem("revizo-corecs-completed");
      if (storedCompletedConcepts) {
        setCompletedConcepts(new Set(JSON.parse(storedCompletedConcepts)));
      }
    } catch {
      // ignore parse errors
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("revizo-bookmarks", JSON.stringify([...bookmarks]));
    }
  }, [bookmarks, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("revizo-revised", JSON.stringify([...revisedTopics]));
    }
  }, [revisedTopics, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("revizo-revised-questions", JSON.stringify([...revisedQuestions]));
    }
  }, [revisedQuestions, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("revizo-corecs-completed", JSON.stringify([...completedConcepts]));
    }
  }, [completedConcepts, mounted]);

  const toggleBookmark = useCallback((questionId: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (questionId: string) => bookmarks.has(questionId),
    [bookmarks]
  );

  const markRevised = useCallback((topicKey: string) => {
    setRevisedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicKey)) {
        next.delete(topicKey);
      } else {
        next.add(topicKey);
      }
      return next;
    });
  }, []);

  const isRevised = useCallback(
    (topicKey: string) => revisedTopics.has(topicKey),
    [revisedTopics]
  );

  const toggleQuestionRevised = useCallback((questionId: string) => {
    setRevisedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, []);

  const isQuestionRevised = useCallback(
    (questionId: string) => revisedQuestions.has(questionId),
    [revisedQuestions]
  );

  const setQuestionsRevised = useCallback((questionIds: string[], mark: boolean) => {
    setRevisedQuestions((prev) => {
      const next = new Set(prev);
      for (const id of questionIds) {
        if (mark) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  const getProgressForSubject = useCallback(
    (subjectSlug: string, totalTopics: number) => {
      if (totalTopics === 0) return 0;
      const revised = [...revisedTopics].filter((key) =>
        key.startsWith(`${subjectSlug}/`)
      ).length;
      return Math.round((revised / totalTopics) * 100);
    },
    [revisedTopics]
  );

  const toggleConceptCompleted = useCallback((conceptId: string) => {
    setCompletedConcepts((prev) => {
      const next = new Set(prev);
      if (next.has(conceptId)) next.delete(conceptId);
      else next.add(conceptId);
      return next;
    });
  }, []);

  const isConceptCompleted = useCallback(
    (conceptId: string) => completedConcepts.has(conceptId),
    [completedConcepts]
  );

  const setConceptsCompleted = useCallback((conceptIds: string[], mark: boolean) => {
    setCompletedConcepts((prev) => {
      const next = new Set(prev);
      for (const id of conceptIds) {
        if (mark) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  return (
    <BookmarkContext.Provider
      value={{
        bookmarks,
        toggleBookmark,
        isBookmarked,
        revisedTopics,
        markRevised,
        isRevised,
        revisedQuestions,
        toggleQuestionRevised,
        isQuestionRevised,
        setQuestionsRevised,
        getProgressForSubject,
        completedConcepts,
        toggleConceptCompleted,
        isConceptCompleted,
        setConceptsCompleted,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  return useContext(BookmarkContext);
}
