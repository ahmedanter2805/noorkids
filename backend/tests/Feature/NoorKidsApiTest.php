<?php

namespace Tests\Feature;

use App\Models\Badge;
use App\Models\Child;
use App\Models\LearningPath;
use App\Models\Lesson;
use App\Models\ParentProfile;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NoorKidsApiTest extends TestCase
{
    use RefreshDatabase;

    protected User $childUser;
    protected Child $child;
    protected User $parentUser;
    protected User $adminUser;
    protected Lesson $lesson;
    protected Quiz $quiz;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Create Users
        $this->childUser = User::create([
            'full_name' => 'Tariq Learner',
            'email' => 'tariq@test.com',
            'password' => bcrypt('password123'),
            'role' => 'CHILD',
        ]);

        $this->child = Child::create([
            'user_id' => $this->childUser->id,
            'age' => 8,
            'avatar' => '👦',
            'xp' => 40,
            'level' => 1,
            'streak' => 2,
            'photo_consent' => false,
        ]);

        $this->parentUser = User::create([
            'full_name' => 'Maryam Parent',
            'email' => 'maryam@test.com',
            'password' => bcrypt('password123'),
            'role' => 'PARENT',
        ]);

        ParentProfile::create([
            'user_id' => $this->parentUser->id,
            'phone_number' => '+1234567890',
        ]);

        $this->adminUser = User::create([
            'full_name' => 'Admin Boss',
            'email' => 'admin@test.com',
            'password' => bcrypt('password123'),
            'role' => 'ADMIN',
        ]);

        // 2. Badges
        Badge::create([
            'name' => 'First Spark',
            'description' => 'Earn 50 XP',
            'icon' => '✨',
            'required_value' => 50,
            'condition_type' => 'XP',
        ]);

        // 3. Learning Path, Lesson, Quiz & Questions
        $path = LearningPath::create([
            'title' => 'Quran Basics',
            'category' => 'QURAN',
            'description' => 'Learn short Surahs',
            'icon' => '📖',
            'is_published' => true,
        ]);

        $this->lesson = Lesson::create([
            'learning_path_id' => $path->id,
            'title' => 'Surah Al-Ikhlas',
            'arabic_text' => 'قُلْ هُوَ اللَّهُ أَحَدٌ',
            'transliteration' => 'Qul huwa Allahu Ahad',
            'explanation' => 'Allah is One and Absolute.',
            'challenge_prompt' => 'Recite 3 times',
            'xp_reward' => 20,
            'order_index' => 1,
        ]);

        $this->quiz = Quiz::create([
            'lesson_id' => $this->lesson->id,
            'title' => 'Quiz: Surah Al-Ikhlas',
            'passing_score' => 70,
            'bonus_xp' => 30,
        ]);

        Question::create([
            'quiz_id' => $this->quiz->id,
            'question_text' => 'Does Allah have partners?',
            'options' => ['No, never', 'Yes', 'Sometimes', 'Maybe'],
            'correct_answer' => 'No, never',
            'explanation' => 'Allah is completely One without partners.',
        ]);
    }

    public function test_unauthenticated_access_returns_401(): void
    {
        $response = $this->getJson('/api/child/dashboard');
        $response->assertStatus(401);
    }

    public function test_child_cannot_access_parent_routes(): void
    {
        $response = $this->actingAs($this->childUser, 'sanctum')
            ->getJson('/api/parent/overview');

        $response->assertStatus(403);
    }

    public function test_parent_cannot_access_admin_routes(): void
    {
        $response = $this->actingAs($this->parentUser, 'sanctum')
            ->getJson('/api/admin/stats');

        $response->assertStatus(403);
    }

    public function test_child_dashboard_returns_profile_and_stats(): void
    {
        $response = $this->actingAs($this->childUser, 'sanctum')
            ->getJson('/api/child/dashboard');

        $response->assertStatus(200)
            ->assertJsonPath('child.full_name', 'Tariq Learner')
            ->assertJsonPath('child.xp', 40);
    }

    public function test_child_can_complete_lesson_and_earn_xp(): void
    {
        $response = $this->actingAs($this->childUser, 'sanctum')
            ->postJson("/api/lessons/{$this->lesson->id}/complete");

        $response->assertStatus(200)
            ->assertJsonPath('first_time', true)
            ->assertJsonPath('xp_awarded', 20)
            ->assertJsonPath('gamification.total_xp', 60); // 40 + 20 = 60 => Unlocks First Spark!

        $this->assertDatabaseHas('progress', [
            'child_id' => $this->child->id,
            'lesson_id' => $this->lesson->id,
            'is_completed' => true,
        ]);
    }

    public function test_child_can_submit_quiz(): void
    {
        $question = $this->quiz->questions()->first();

        $response = $this->actingAs($this->childUser, 'sanctum')
            ->postJson("/api/quizzes/{$this->quiz->id}/submit", [
                'answers' => [
                    [
                        'question_id' => $question->id,
                        'answer' => 'No, never',
                    ],
                ],
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('score', 100)
            ->assertJsonPath('passed', true);
    }

    public function test_child_can_submit_recitation(): void
    {
        $response = $this->actingAs($this->childUser, 'sanctum')
            ->postJson('/api/child/recitations', [
                'lesson_id' => $this->lesson->id,
                'score' => 85,
                'transcript' => 'قُلْ هُوَ اللَّهُ أَحَدٌ',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('attempt.score', 85);
    }

    public function test_child_badges_shows_accurate_progress(): void
    {
        $response = $this->actingAs($this->childUser, 'sanctum')
            ->getJson('/api/child/badges');

        $response->assertStatus(200)
            ->assertJsonPath('badges.0.name', 'First Spark')
            ->assertJsonPath('badges.0.current_value', 40) // 40/50 XP
            ->assertJsonPath('badges.0.is_unlocked', false);
    }
}
