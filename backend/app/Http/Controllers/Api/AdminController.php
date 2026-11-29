<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Badge;
use App\Models\Child;
use App\Models\LearningPath;
use App\Models\Lesson;
use App\Models\Progress;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\RecitationAttempt;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function stats(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'total_users' => User::count(),
                'total_children' => Child::count(),
                'total_learning_paths' => LearningPath::count(),
                'total_lessons' => Lesson::count(),
                'total_completions' => Progress::where('is_completed', true)->count(),
                'total_recitations' => RecitationAttempt::count(),
                'total_quizzes' => Quiz::count(),
                'total_badges' => Badge::count(),
            ],
        ]);
    }

    public function users(): JsonResponse
    {
        $users = User::with(['child', 'parentProfile'])->orderBy('created_at', 'desc')->get();

        return response()->json([
            'users' => $users,
        ]);
    }

    public function deleteUser(int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        if ($user->isAdmin()) {
            return response()->json(['message' => 'Cannot delete admin account'], 403);
        }

        $user->delete();

        return response()->json([
            'message' => 'User deleted successfully',
        ]);
    }

    public function paths(): JsonResponse
    {
        $paths = LearningPath::withCount('lessons')->get();
        return response()->json(['paths' => $paths]);
    }

    public function storePath(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|in:QURAN,SALAH,RAMADAN,ISLAMIC_STORIES,MUSLIM_CHARACTER',
            'description' => 'required|string',
            'icon' => 'required|string',
            'color_theme' => 'nullable|string',
            'is_published' => 'boolean',
        ]);

        $path = LearningPath::create($validated);
        return response()->json(['message' => 'Learning path created', 'path' => $path], 201);
    }

    public function lessons(Request $request): JsonResponse
    {
        $lessons = Lesson::with('learningPath')->orderBy('order_index')->get();
        return response()->json(['lessons' => $lessons]);
    }

    public function storeLesson(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'learning_path_id' => 'required|exists:learning_paths,id',
            'title' => 'required|string|max:255',
            'arabic_text' => 'required|string',
            'transliteration' => 'required|string',
            'explanation' => 'required|string',
            'challenge_prompt' => 'required|string',
            'xp_reward' => 'required|integer|min:5',
            'order_index' => 'required|integer',
        ]);

        $lesson = Lesson::create($validated);
        return response()->json(['message' => 'Lesson created', 'lesson' => $lesson], 201);
    }
}
