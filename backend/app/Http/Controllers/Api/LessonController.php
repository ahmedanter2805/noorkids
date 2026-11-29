<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\Progress;
use App\Services\GamificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LessonController extends Controller
{
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $child = ($user && $user->isChild()) ? $user->child : null;

        $lesson = Lesson::with(['learningPath', 'quiz:id,lesson_id,title,passing_score,bonus_xp'])
            ->findOrFail($id);

        $data = $lesson->toArray();

        if ($child) {
            $progress = Progress::where('child_id', $child->id)
                ->where('lesson_id', $lesson->id)
                ->first();

            $data['progress'] = $progress ? [
                'is_completed' => $progress->is_completed,
                'completion_percentage' => $progress->completion_percentage,
                'best_quiz_score' => $progress->best_quiz_score,
                'quiz_failed_pending' => $progress->quiz_failed_pending,
            ] : null;
        }

        return response()->json([
            'lesson' => $data,
        ]);
    }

    public function complete(Request $request, int $id, GamificationService $gamification): JsonResponse
    {
        $user = $request->user();
        $child = $user->child;

        if (!$child) {
            return response()->json(['message' => 'Child profile not found'], 404);
        }

        $lesson = Lesson::with('learningPath')->findOrFail($id);

        $progress = Progress::firstOrCreate(
            ['child_id' => $child->id, 'lesson_id' => $lesson->id],
            ['completion_percentage' => 0, 'is_completed' => false]
        );

        $firstTimeComplete = !$progress->is_completed;
        $progress->is_completed = true;
        $progress->completion_percentage = 100;
        $progress->save();

        $rewardResult = null;
        if ($firstTimeComplete) {
            $category = $lesson->learningPath ? $lesson->learningPath->category : null;
            $rewardResult = $gamification->awardXP($child, $lesson->xp_reward, $category);
        }

        return response()->json([
            'message' => 'Lesson completed successfully! Mabrook! 🎉',
            'first_time' => $firstTimeComplete,
            'xp_awarded' => $firstTimeComplete ? $lesson->xp_reward : 0,
            'gamification' => $rewardResult,
            'progress' => $progress,
        ]);
    }
}
