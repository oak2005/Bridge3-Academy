"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  fetchTrackSequenceForModule,
  getNextStep,
  getPreviousStep,
  getItemUrl,
  getItemLabel,
  SequenceItem,
} from "@/lib/progress/courseSequence";
import {
  smoothSpring,
  snappySpring,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface QuizOption {
  id: string;
  option_text: string;
}
interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}
interface QuizData {
  quizId: string;
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
}
interface QuizResult {
  score: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  passingScore: number;
}

export default function QuizPage() {
  const params = useParams<{ moduleId: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [trackSequence, setTrackSequence] = useState<SequenceItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/quiz/by-module/${params.moduleId}`);
        if (res.ok) {
          const q = await res.json();
          setQuiz(q);
        }

        const seqRes = await fetchTrackSequenceForModule(
          supabaseBrowser,
          params.moduleId
        );
        if (seqRes) {
          setTrackSequence(seqRes.sequence);
        }
      } catch (err) {
        console.error("Failed to load quiz or sequence:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [params.moduleId]);

  function selectAnswer(questionId: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function handleSubmit() {
    if (!quiz) return;
    setSubmitting(true);
    setError("");

    const { data: sessionData } = await supabaseBrowser.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setError("You need to be signed in.");
      setSubmitting(false);
      return;
    }

    const payload = {
      quizId: quiz.quizId,
      answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      })),
    };

    const res = await fetch("/api/quiz/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error || "Failed to submit quiz.");
      setSubmitting(false);
      return;
    }

    setResult(await res.json());
    setSubmitting(false);
  }

  const currentQuizId = quiz?.quizId || "";
  const nextStep =
    trackSequence.length > 0 && currentQuizId
      ? getNextStep(trackSequence, currentQuizId)
      : null;
  const prevStep =
    trackSequence.length > 0 && currentQuizId
      ? getPreviousStep(trackSequence, currentQuizId)
      : null;

  function handleGoNext() {
    if (nextStep === "track_finished") {
      router.push("/dashboard/certification");
    } else if (nextStep && typeof nextStep === "object") {
      router.push(getItemUrl(nextStep));
    } else {
      router.push("/dashboard/assessments");
    }
  }

  function handleGoPrev() {
    if (prevStep && prevStep !== "start_of_track") {
      router.push(getItemUrl(prevStep));
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <div className="h-8 w-56 animate-pulse rounded-xl bg-paper-raised" />
        <div className="mt-6 h-64 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <p className="text-ink-muted">No quiz found for this module.</p>
        <Link
          href="/dashboard/assessments"
          className="mt-2 inline-block text-sm font-semibold text-accent hover:underline"
        >
          Back to Assessments
        </Link>
      </div>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-content px-6 py-16">
        <SpotlightCard
          interactive={false}
          className="mx-auto max-w-xl p-8 text-center"
        >
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
              result.passed
                ? "border-accent/40 bg-accent-tint text-accent"
                : "border-amber-500/40 bg-amber-500/10 text-amber-400"
            }`}
          >
            {result.passed ? (
              <Award className="h-6 w-6" strokeWidth={1.5} />
            ) : (
              <RotateCcw className="h-6 w-6" strokeWidth={1.5} />
            )}
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {result.passed ? "Quiz Passed" : "Not quite — try again"}
          </h1>
          <p className="mt-3 text-sm text-ink-soft">
            You scored{" "}
            <strong
              className={`font-mono ${
                result.passed ? "text-accent" : "text-amber-400"
              }`}
            >
              {result.score}%
            </strong>{" "}
            ({result.correctCount} of {result.totalCount} correct). Passing
            score is {result.passingScore}%.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {result.passed ? (
              <>
                {nextStep && (
                  <TactileButton
                    type="button"
                    onClick={handleGoNext}
                    className="px-6 py-2.5 text-xs"
                  >
                    <span>
                      {nextStep === "track_finished"
                        ? "Finish Track"
                        : getItemLabel(nextStep)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </TactileButton>
                )}
                <TactileButton
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setResult(null);
                    setAnswers({});
                    setCurrentIndex(0);
                  }}
                  className="px-5 py-2.5 text-xs"
                >
                  Retake quiz
                </TactileButton>
                <TactileButton
                  type="button"
                  variant="ghost"
                  onClick={() => router.push("/dashboard/assessments")}
                  className="px-4 py-2.5 text-xs"
                >
                  Back to Assessments
                </TactileButton>
              </>
            ) : (
              <>
                <TactileButton
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setAnswers({});
                    setCurrentIndex(0);
                  }}
                  className="px-6 py-2.5 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Try again</span>
                </TactileButton>
                {prevStep && prevStep !== "start_of_track" && (
                  <TactileButton
                    type="button"
                    variant="secondary"
                    onClick={handleGoPrev}
                    className="px-5 py-2.5 text-xs"
                  >
                    Review {prevStep.title || "previous lesson"}
                  </TactileButton>
                )}
                {nextStep && (
                  <TactileButton
                    type="button"
                    variant="secondary"
                    onClick={handleGoNext}
                    className="px-5 py-2.5 text-xs"
                  >
                    Continue anyway →
                  </TactileButton>
                )}
                <TactileButton
                  type="button"
                  variant="ghost"
                  onClick={() => router.push("/dashboard/assessments")}
                  className="px-4 py-2.5 text-xs"
                >
                  Back to Assessments
                </TactileButton>
              </>
            )}
          </div>
        </SpotlightCard>
      </div>
    );
  }

  const question = quiz.questions[currentIndex];
  const isLast = currentIndex === quiz.questions.length - 1;
  const hasAnswered = !!answers[question.id];
  const progressPct = ((currentIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span className="font-mono font-semibold text-accent">
            Question {currentIndex + 1} / {quiz.questions.length}
          </span>
          {prevStep && prevStep !== "start_of_track" && (
            <button
              type="button"
              onClick={handleGoPrev}
              className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back to lesson</span>
            </button>
          )}
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full border hairline-border bg-paper-raised">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={smoothSpring}
            className="h-full rounded-full bg-accent"
          />
        </div>

        <SpotlightCard interactive={false} className="mt-6 p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={question.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={snappySpring}
            >
              <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                {question.question}
              </h1>

              <div className="mt-6 flex flex-col gap-3">
                {question.options.map((opt) => {
                  const selected = answers[question.id] === opt.id;
                  return (
                    <motion.label
                      key={opt.id}
                      whileTap={{ scale: 0.985 }}
                      transition={snappySpring}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-sm transition-colors ${
                        selected
                          ? "border-accent bg-accent-tint/70 font-medium text-ink"
                          : "hairline-border bg-paper text-ink-soft hover:bg-paper-hover"
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={selected}
                        onChange={() => selectAnswer(question.id, opt.id)}
                        className="sr-only"
                      />
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          selected ? "text-accent" : "text-ink-muted/35"
                        }`}
                        strokeWidth={1.5}
                      />
                      <span>{opt.option_text}</span>
                    </motion.label>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {error && (
            <p className="mt-4 text-xs font-medium text-red-400">{error}</p>
          )}

          <div className="mt-8 flex justify-between border-t hairline-border pt-5">
            <TactileButton
              type="button"
              variant="secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
              className="px-5 py-2 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back</span>
            </TactileButton>
            {isLast ? (
              <TactileButton
                type="button"
                onClick={handleSubmit}
                disabled={!hasAnswered || submitting}
                className="px-6 py-2 text-xs"
              >
                {submitting ? "Submitting…" : "Submit quiz"}
              </TactileButton>
            ) : (
              <TactileButton
                type="button"
                disabled={!hasAnswered}
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="px-5 py-2 text-xs"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileButton>
            )}
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
