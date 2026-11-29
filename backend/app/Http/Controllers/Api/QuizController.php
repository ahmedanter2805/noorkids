<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SubmitQuizRequest;
use App\Models\Progress;
use App\Models\Quiz;
use App\Services\GamificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    public function show(int $id): JsonResponse
    {
        $quiz = Quiz::with(['questions' => function ($q) {
            $q->select('id', 'quiz_id', 'question_text', 'options');
        }])->findOrFail($id);

        return response()->json([
            'quiz' => $quiz,
        ]);
    }

    public function submit(SubmitQuizRequest $request, int $id, GamificationService $gamification): JsonResponse
    {
        $user = $request->user();
        $child = $user->child;

        if (!$child) {
            return response()->json(['message' => 'Child profile not found'], 404);
        }

        $quiz = Quiz::with('questions', 'lesson.learningPath')->findOrFail($id);
        $submittedAnswers = collect($request->validated()['answers'])->keyBy('question_id');

        $totalQuestions = $quiz->questions->count();
        $correctCount = 0;
        $results = [];

        foreach ($quiz->questions as $question) {
            $sub = $submittedAnswers->get($question->id);
            $userAns = $sub ? trim($sub['answer']) : null;
            $isCorrect = ($userAns === trim($question->correct_answer));

            if ($isCorrect) {
                $correctCount++;
            }

            $results[] = [
                'question_id' => $question->id,
                'question_text' => $question->question_text,
                'user_answer' => $userAns,
                'correct_answer' => $question->correct_answer,
                'is_correct' => $isCorrect,
                'explanation' => $question->explanation,
            ];
        }

        $scorePercent = $totalQuestions > 0 ? (int) round(($correctCount / $totalQuestions) * 100) : 0;
        $passed = $scorePercent >= $quiz->passing_score;

        $progress = Progress::firstOrCreate(
            ['child_id' => $child->id, 'lesson_id' => $quiz->lesson_id],
            ['completion_percentage' => 0, 'is_completed' => false]
        );

        $previousBest = $progress->best_quiz_score ?? 0;
        if ($scorePercent > $previousBest) {
            $progress->best_quiz_score = $scorePercent;
        }

        $progress->quiz_failed_pending = !$passed;
        $progress->save();

        $xpEarned = 0;
        $gamificationResult = null;

        if ($passed) {
            $xpEarned = $quiz->bonus_xp;
            $category = $quiz->lesson && $quiz->lesson->learningPath ? $quiz->lesson->learningPath->category : null;
            $gamificationResult = $gamification->awardXP($child, $xpEarned, $category);
        }

        return response()->json([
            'score' => $scorePercent,
            'correct_count' => $correctCount,
            'total_questions' => $totalQuestions,
            'passed' => $passed,
            'passing_score' => $quiz->passing_score,
            'xp_earned' => $xpEarned,
            'gamification' => $gamificationResult,
            'question_results' => $results,
        ]);
    }
}
