<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LearningPath;
use App\Models\Progress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LearningPathController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $child = ($user && $user->isChild()) ? $user->child : null;

        $paths = LearningPath::where('is_published', true)
            ->withCount('lessons')
            ->get();

        $data = $paths->map(function ($path) use ($child) {
            $pathData = $path->toArray();

            if ($child) {
                $completedCount = Progress::where('child_id', $child->id)
                    ->whereIn('lesson_id', $path->lessons()->pluck('id'))
                    ->where('is_completed', true)
                    ->count();

                $total = $path->lessons_count;
                $pathData['completed_lessons_count'] = $completedCount;
                $pathData['progress_percentage'] = $total > 0 ? (int) round(($completedCount / $total) * 100) : 0;
            }

            return $pathData;
        });

        return response()->json([
            'paths' => $data,
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $child = ($user && $user->isChild()) ? $user->child : null;

        $path = LearningPath::where('is_published', true)
            ->with(['lessons' => function ($q) {
                $q->orderBy('order_index');
            }])
            ->findOrFail($id);

        $pathData = $path->toArray();

        if ($child) {
            $childProgress = Progress::where('child_id', $child->id)
                ->whereIn('lesson_id', $path->lessons->pluck('id'))
                ->get()
                ->keyBy('lesson_id');

            $pathData['lessons'] = $path->lessons->map(function ($lesson) use ($childProgress) {
                $p = $childProgress->get($lesson->id);
                $lData = $lesson->toArray();
                $lData['progress'] = $p ? [
                    'is_completed' => $p->is_completed,
                    'completion_percentage' => $p->completion_percentage,
                    'best_quiz_score' => $p->best_quiz_score,
                    'quiz_failed_pending' => $p->quiz_failed_pending,
                ] : null;
                return $lData;
            });

            $completedCount = $childProgress->where('is_completed', true)->count();
            $total = $path->lessons->count();
            $pathData['completed_lessons_count'] = $completedCount;
            $pathData['progress_percentage'] = $total > 0 ? (int) round(($completedCount / $total) * 100) : 0;
        }

        return response()->json([
            'path' => $pathData,
        ]);
    }
}
