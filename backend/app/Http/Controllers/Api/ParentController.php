<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddChildRequest;
use App\Http\Requests\UploadPhotoRequest;
use App\Models\Child;
use App\Models\LearningPath;
use App\Models\Progress;
use App\Models\User;
use App\Services\GamificationService;
use App\Services\SupabaseStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ParentController extends Controller
{
    public function overview(Request $request): JsonResponse
    {
        $user = $request->user();
        $parent = $user->parentProfile;

        if (!$parent) {
            return response()->json(['message' => 'Parent profile not found'], 404);
        }

        $children = $parent->children()->with('user')->get();

        $childrenData = $children->map(function ($child) {
            $completedLessons = Progress::where('child_id', $child->id)
                ->where('is_completed', true)
                ->count();

            $unlockedBadgesCount = $child->badges()->count();

            return [
                'id' => $child->id,
                'full_name' => $child->user->full_name,
                'email' => $child->user->email,
                'age' => $child->age,
                'avatar' => $child->avatar,
                'photo_path' => $child->photo_path,
                'photo_consent' => $child->photo_consent,
                'xp' => $child->xp,
                'level' => $child->level,
                'streak' => $child->streak,
                'completed_lessons_count' => $completedLessons,
                'unlocked_badges_count' => $unlockedBadgesCount,
            ];
        });

        return response()->json([
            'parent' => [
                'id' => $parent->id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'phone_number' => $parent->phone_number,
            ],
            'children' => $childrenData,
        ]);
    }

    public function childDetail(Request $request, int $id, GamificationService $gamification): JsonResponse
    {
        $user = $request->user();
        $parent = $user->parentProfile;

        $child = Child::where('id', $id)
            ->where('parent_profile_id', $parent->id)
            ->with(['user', 'badges'])
            ->firstOrFail();

        $paths = LearningPath::where('is_published', true)->with('lessons')->get();

        $pathProgress = $paths->map(function ($path) use ($child) {
            $total = $path->lessons->count();
            $completed = Progress::where('child_id', $child->id)
                ->whereIn('lesson_id', $path->lessons->pluck('id'))
                ->where('is_completed', true)
                ->count();

            return [
                'path_id' => $path->id,
                'title' => $path->title,
                'category' => $path->category,
                'icon' => $path->icon,
                'total_lessons' => $total,
                'completed_lessons' => $completed,
                'progress_percentage' => $total > 0 ? (int) round(($completed / $total) * 100) : 0,
            ];
        });

        $recentProgress = Progress::where('child_id', $child->id)
            ->with('lesson.learningPath')
            ->orderBy('updated_at', 'desc')
            ->take(10)
            ->get();

        $smartNext = $gamification->getSmartNextLesson($child);

        return response()->json([
            'child' => [
                'id' => $child->id,
                'full_name' => $child->user->full_name,
                'email' => $child->user->email,
                'age' => $child->age,
                'avatar' => $child->avatar,
                'photo_path' => $child->photo_path,
                'photo_consent' => $child->photo_consent,
                'xp' => $child->xp,
                'level' => $child->level,
                'streak' => $child->streak,
            ],
            'path_progress' => $pathProgress,
            'recent_progress' => $recentProgress,
            'unlocked_badges' => $child->badges,
            'smart_next_lesson' => $smartNext,
        ]);
    }

    public function addChild(AddChildRequest $request): JsonResponse
    {
        $user = $request->user();
        $parent = $user->parentProfile;
        $validated = $request->validated();

        $childUser = User::create([
            'full_name' => $validated['full_name'],
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
            'role' => 'CHILD',
        ]);

        $child = Child::create([
            'user_id' => $childUser->id,
            'parent_profile_id' => $parent->id,
            'age' => $validated['age'],
            'avatar' => $validated['avatar'] ?? '👦',
            'xp' => 0,
            'level' => 1,
            'streak' => 1,
        ]);

        return response()->json([
            'message' => 'Child account added successfully!',
            'child' => [
                'id' => $child->id,
                'full_name' => $childUser->full_name,
                'email' => $childUser->email,
                'age' => $child->age,
                'avatar' => $child->avatar,
                'xp' => $child->xp,
                'level' => $child->level,
            ],
        ], 201);
    }

    public function uploadPhoto(UploadPhotoRequest $request, int $id, SupabaseStorageService $storage): JsonResponse
    {
        $user = $request->user();
        $parent = $user->parentProfile;

        $child = Child::where('id', $id)
            ->where('parent_profile_id', $parent->id)
            ->firstOrFail();

        $photoFile = $request->file('photo');
        $extension = $photoFile->getClientOriginalExtension();
        $filename = "child_{$child->id}_" . time() . ".{$extension}";

        $url = $storage->uploadFile($photoFile->getPathname(), $filename, $photoFile->getMimeType());

        $child->photo_path = $url;
        $child->photo_consent = true;
        $child->save();

        return response()->json([
            'message' => 'Photo uploaded successfully with parental consent.',
            'photo_path' => $url,
        ]);
    }

    public function deletePhoto(Request $request, int $id, SupabaseStorageService $storage): JsonResponse
    {
        $user = $request->user();
        $parent = $user->parentProfile;

        $child = Child::where('id', $id)
            ->where('parent_profile_id', $parent->id)
            ->firstOrFail();

        if ($child->photo_path) {
            $filename = basename(parse_url($child->photo_path, PHP_URL_PATH));
            $storage->deleteFile($filename);
        }

        $child->photo_path = null;
        $child->photo_consent = false;
        $child->save();

        return response()->json([
            'message' => 'Photo removed successfully.',
        ]);
    }
}
