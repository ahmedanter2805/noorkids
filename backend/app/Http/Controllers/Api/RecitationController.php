<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RecitationRequest;
use App\Models\Badge;
use App\Models\RecitationAttempt;
use App\Services\GamificationService;
use Illuminate\Http\JsonResponse;

class RecitationController extends Controller
{
    public function store(RecitationRequest $request, GamificationService $gamification): JsonResponse
    {
        $user = $request->user();
        $child = $user->child;

        if (!$child) {
            return response()->json(['message' => 'Child profile not found'], 404);
        }

        $validated = $request->validated();

        $attempt = RecitationAttempt::create([
            'child_id' => $child->id,
            'lesson_id' => $validated['lesson_id'],
            'score' => $validated['score'],
            'transcript' => $validated['transcript'] ?? null,
        ]);

        // Award XP based on score
        $xpEarned = (int) round(($validated['score'] / 100) * 30); // up to 30 XP
        $gamificationResult = $gamification->awardXP($child, $xpEarned, 'RECITATION');

        // Check for 'Young Reciter' badge if score >= 60%
        if ($validated['score'] >= 60) {
            $reciterBadge = Badge::where('name', 'Young Reciter')->first();
            if ($reciterBadge && !$child->badges()->where('badge_id', $reciterBadge->id)->exists()) {
                $child->badges()->attach($reciterBadge->id, ['unlocked_at' => now()]);
                $gamificationResult['unlocked_badges'][] = $reciterBadge;
            }
        }

        return response()->json([
            'message' => 'Recitation attempt recorded successfully! Maa Shaa Allah! 🌟',
            'attempt' => $attempt,
            'xp_earned' => $xpEarned,
            'gamification' => $gamificationResult,
        ], 201);
    }
}
