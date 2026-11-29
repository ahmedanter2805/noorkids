<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Badge;
use App\Models\Progress;
use App\Services\GamificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChildController extends Controller
{
    public function dashboard(Request $request, GamificationService $gamification): JsonResponse
    {
        $user = $request->user();
        $child = $user->child;

        if (!$child) {
            return response()->json(['message' => 'Child profile not found'], 404);
        }

        $recentProgress = Progress::where('child_id', $child->id)
            ->with(['lesson.learningPath'])
            ->orderBy('updated_at', 'desc')
            ->take(5)
            ->get();

        $unlockedBadges = $child->badges()->get();
        $smartNext = $gamification->getSmartNextLesson($child);

        return response()->json([
            'child' => [
                'id' => $child->id,
                'full_name' => $user->full_name,
                'age' => $child->age,
                'avatar' => $child->avatar,
                'photo_path' => $child->photo_path,
                'photo_consent' => $child->photo_consent,
                'xp' => $child->xp,
                'level' => $child->level,
                'streak' => $child->streak,
            ],
            'smart_next_lesson' => $smartNext,
            'recent_progress' => $recentProgress,
            'unlocked_badges' => $unlockedBadges,
        ]);
    }

    public function badges(Request $request): JsonResponse
    {
        $user = $request->user();
        $child = $user->child;

        if (!$child) {
            return response()->json(['message' => 'Child profile not found'], 404);
        }

        $allBadges = Badge::all();
        $unlockedBadgeIds = $child->badges()->pluck('badges.id')->toArray();

        $badgesData = $allBadges->map(function ($badge) use ($child, $unlockedBadgeIds) {
            $isUnlocked = in_array($badge->id, $unlockedBadgeIds);
            $currentProgress = 0;

            if ($isUnlocked) {
                $currentProgress = $badge->required_value;
            } else {
                if ($badge->condition_type === 'XP') {
                    $currentProgress = min($child->xp, $badge->required_value);
                } elseif ($badge->name === 'Quiz Champion') {
                    $highCount = Progress::where('child_id', $child->id)
                        ->where('best_quiz_score', '>=', 80)
                        ->count();
                    $currentProgress = min($highCount, $badge->required_value);
                }
            }

            return [
                'id' => $badge->id,
                'name' => $badge->name,
                'description' => $badge->description,
                'icon' => $badge->icon,
                'required_value' => $badge->required_value,
                'condition_type' => $badge->condition_type,
                'is_unlocked' => $isUnlocked,
                'current_value' => $currentProgress,
                'progress_percentage' => $badge->required_value > 0
                    ? (int) min(100, round(($currentProgress / $badge->required_value) * 100))
                    : ($isUnlocked ? 100 : 0),
            ];
        });

        return response()->json([
            'badges' => $badgesData,
        ]);
    }

    public function recommendation(Request $request, GamificationService $gamification): JsonResponse
    {
        $user = $request->user();
        $child = $user->child;

        if (!$child) {
            return response()->json(['message' => 'Child profile not found'], 404);
        }

        $recommendation = $gamification->getSmartNextLesson($child);

        return response()->json([
            'recommendation' => $recommendation,
        ]);
    }
}
