<?php

namespace App\Services;

use App\Models\Badge;
use App\Models\Child;
use App\Models\LearningPath;
use App\Models\Progress;

class GamificationService
{
    public function awardXP(Child $child, int $xpEarned, ?string $category = null): array
    {
        $oldLevel = $child->level;
        $child->xp += $xpEarned;
        $child->level = (int) floor($child->xp / 100) + 1;
        $child->save();

        $leveledUp = $child->level > $oldLevel;
        $unlockedBadges = $this->checkBadges($child, $category);

        return [
            'xp_earned' => $xpEarned,
            'total_xp' => $child->xp,
            'level' => $child->level,
            'leveled_up' => $leveledUp,
            'unlocked_badges' => $unlockedBadges,
        ];
    }

    public function checkBadges(Child $child, ?string $category = null): array
    {
        $unlocked = [];
        $existingBadgeIds = $child->badges()->pluck('badges.id')->toArray();

        // 1. XP Badges (e.g. First Spark @ 50, Bright Learner @ 100)
        $xpBadges = Badge::where('condition_type', 'XP')
            ->where('required_value', '<=', $child->xp)
            ->whereNotIn('id', $existingBadgeIds)
            ->get();

        foreach ($xpBadges as $badge) {
            $child->badges()->attach($badge->id, ['unlocked_at' => now()]);
            $unlocked[] = $badge;
            $existingBadgeIds[] = $badge->id;
        }

        // 2. Quiz Champion Badge (3 quizzes with score >= 80)
        $quizChampionBadge = Badge::where('name', 'Quiz Champion')
            ->whereNotIn('id', $existingBadgeIds)
            ->first();
        if ($quizChampionBadge) {
            $highQuizzes = Progress::where('child_id', $child->id)
                ->where('best_quiz_score', '>=', 80)
                ->count();
            if ($highQuizzes >= $quizChampionBadge->required_value) {
                $child->badges()->attach($quizChampionBadge->id, ['unlocked_at' => now()]);
                $unlocked[] = $quizChampionBadge;
                $existingBadgeIds[] = $quizChampionBadge->id;
            }
        }

        // 3. Category path completion badges (e.g., Prayer Star, Ramadan Hero)
        if ($category) {
            $pathBadge = Badge::where('condition_type', $category)
                ->whereNotIn('id', $existingBadgeIds)
                ->first();

            if ($pathBadge) {
                $path = LearningPath::where('category', $category)->first();
                if ($path) {
                    $totalLessons = $path->lessons()->count();
                    $completedLessons = Progress::where('child_id', $child->id)
                        ->whereIn('lesson_id', $path->lessons()->pluck('id'))
                        ->where('is_completed', true)
                        ->count();

                    if ($totalLessons > 0 && $completedLessons >= $totalLessons) {
                        $child->badges()->attach($pathBadge->id, ['unlocked_at' => now()]);
                        $unlocked[] = $pathBadge;
                    }
                }
            }
        }

        return $unlocked;
    }

    public function getSmartNextLesson(Child $child): ?array
    {
        // 1. Retry failed quiz
        $failedProgress = Progress::where('child_id', $child->id)
            ->where('quiz_failed_pending', true)
            ->with(['lesson.learningPath'])
            ->first();

        if ($failedProgress && $failedProgress->lesson) {
            return [
                'lesson' => $failedProgress->lesson,
                'path' => $failedProgress->lesson->learningPath,
                'reason' => 'quiz_retry',
                'message' => 'You were so close on this quiz! Give it another try to earn your stars! ⭐',
            ];
        }

        // 2. Next incomplete lesson from paths, prioritised by active progress
        $paths = LearningPath::where('is_published', true)->with('lessons')->get();
        $bestCandidate = null;
        $lowestCompletionPercent = 101;

        foreach ($paths as $path) {
            $total = $path->lessons->count();
            if ($total === 0) continue;

            $completedIds = Progress::where('child_id', $child->id)
                ->whereIn('lesson_id', $path->lessons->pluck('id'))
                ->where('is_completed', true)
                ->pluck('lesson_id')
                ->toArray();

            $pct = ($total > 0) ? (count($completedIds) / $total) * 100 : 0;

            if (count($completedIds) < $total) {
                // Find first uncompleted lesson
                $firstIncomplete = $path->lessons->first(function ($l) use ($completedIds) {
                    return !in_array($l->id, $completedIds);
                });

                if ($firstIncomplete && (count($completedIds) > 0 || $pct < $lowestCompletionPercent)) {
                    $bestCandidate = [
                        'lesson' => $firstIncomplete,
                        'path' => $path,
                        'reason' => count($completedIds) > 0 ? 'continue_path' : 'new_path',
                        'message' => count($completedIds) > 0
                            ? 'Keep going with ' . $path->title . '!'
                            : 'Start a wonderful new adventure in ' . $path->title . '!',
                    ];
                    if (count($completedIds) > 0) {
                        // Prioritize resuming an in-progress path
                        break;
                    }
                    $lowestCompletionPercent = $pct;
                }
            }
        }

        return $bestCandidate;
    }
}
