<?php

namespace Database\Seeders;

use App\Models\Badge;
use App\Models\Child;
use App\Models\LearningPath;
use App\Models\Lesson;
use App\Models\ParentProfile;
use App\Models\Progress;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ==========================================
        // 1. DEMO USERS (password: noorkids123)
        // ==========================================
        $password = Hash::make('noorkids123');

        // Admin
        $adminUser = User::updateOrCreate(
            ['email' => 'admin@noorkids.com'],
            ['full_name' => 'Ustadh Zayd (Admin)', 'password' => $password, 'role' => 'ADMIN']
        );

        // Parent
        $parentUser = User::updateOrCreate(
            ['email' => 'parent@noorkids.com'],
            ['full_name' => 'Dr. Fatima Al-Hassan', 'password' => $password, 'role' => 'PARENT']
        );

        $parentProfile = ParentProfile::updateOrCreate(
            ['user_id' => $parentUser->id],
            ['phone_number' => '+966 50 123 4567']
        );

        // Child 1: Omar (Age 9, Level 3, 235 XP, Streak 5)
        $omarUser = User::updateOrCreate(
            ['email' => 'omar@noorkids.com'],
            ['full_name' => 'Omar Al-Hassan', 'password' => $password, 'role' => 'CHILD']
        );

        $omarChild = Child::updateOrCreate(
            ['user_id' => $omarUser->id],
            [
                'parent_profile_id' => $parentProfile->id,
                'age' => 9,
                'avatar' => '👦',
                'xp' => 235,
                'level' => 3,
                'streak' => 5,
                'photo_consent' => false,
            ]
        );

        // Child 2: Sara (Age 7, Level 1, 40 XP, Streak 2)
        $saraUser = User::updateOrCreate(
            ['email' => 'sara@noorkids.com'],
            ['full_name' => 'Sara Al-Hassan', 'password' => $password, 'role' => 'CHILD']
        );

        $saraChild = Child::updateOrCreate(
            ['user_id' => $saraUser->id],
            [
                'parent_profile_id' => $parentProfile->id,
                'age' => 7,
                'avatar' => '👧',
                'xp' => 40,
                'level' => 1,
                'streak' => 2,
                'photo_consent' => false,
            ]
        );

        // ==========================================
        // 2. BADGES
        // ==========================================
        $badgeData = [
            [
                'name' => 'First Spark',
                'description' => 'Earn your first 50 XP on your journey of Islamic light.',
                'icon' => '✨',
                'required_value' => 50,
                'condition_type' => 'XP',
            ],
            [
                'name' => 'Bright Learner',
                'description' => 'Reach 100 XP and glow brightly with knowledge.',
                'icon' => '🌟',
                'required_value' => 100,
                'condition_type' => 'XP',
            ],
            [
                'name' => 'Quiz Champion',
                'description' => 'Score 80% or higher on 3 quizzes.',
                'icon' => '🏆',
                'required_value' => 3,
                'condition_type' => 'QUIZ',
            ],
            [
                'name' => 'Prayer Star',
                'description' => 'Complete all lessons in the Daily Prayer path.',
                'icon' => '🕌',
                'required_value' => 1,
                'condition_type' => 'SALAH',
            ],
            [
                'name' => 'Ramadan Hero',
                'description' => 'Complete all lessons in the Ramadan & Fasting path.',
                'icon' => '🌙',
                'required_value' => 1,
                'condition_type' => 'RAMADAN',
            ],
            [
                'name' => 'Young Reciter',
                'description' => 'Score 60% or higher in Quran recitation practice.',
                'icon' => '🎙️',
                'required_value' => 60,
                'condition_type' => 'RECITATION',
            ],
        ];

        $badges = [];
        foreach ($badgeData as $b) {
            $badges[$b['name']] = Badge::updateOrCreate(['name' => $b['name']], $b);
        }

        // Omar unlocked First Spark and Bright Learner
        $omarChild->badges()->syncWithoutDetaching([
            $badges['First Spark']->id => ['unlocked_at' => now()->subDays(4)],
            $badges['Bright Learner']->id => ['unlocked_at' => now()->subDays(2)],
        ]);

        // ==========================================
        // 3. CURRICULUM: 5 PATHS x 4 LESSONS x 5 QUESTIONS
        // ==========================================
        $curriculumJson = file_get_contents(__DIR__ . '/curriculum.json');
        $curriculum = json_decode($curriculumJson, true);

        $allCreatedLessons = [];

        foreach ($curriculum as $pData) {
            $path = LearningPath::updateOrCreate(
                ['category' => $pData['category']],
                [
                    'title' => $pData['title'],
                    'description' => $pData['description'],
                    'icon' => $pData['icon'],
                    'color_theme' => $pData['color_theme'],
                    'is_published' => true,
                ]
            );

            foreach ($pData['lessons'] as $lData) {
                $lesson = Lesson::updateOrCreate(
                    [
                        'learning_path_id' => $path->id,
                        'order_index' => $lData['order_index'],
                    ],
                    [
                        'title' => $lData['title'],
                        'arabic_text' => $lData['arabic_text'],
                        'transliteration' => $lData['transliteration'],
                        'explanation' => $lData['explanation'],
                        'challenge_prompt' => $lData['challenge_prompt'],
                        'xp_reward' => $lData['xp_reward'],
                    ]
                );

                $allCreatedLessons[] = $lesson;

                $quiz = Quiz::updateOrCreate(
                    ['lesson_id' => $lesson->id],
                    [
                        'title' => 'Quiz: ' . $lesson->title,
                        'passing_score' => 70,
                        'bonus_xp' => 30,
                    ]
                );

                foreach ($lData['questions'] as $qData) {
                    Question::updateOrCreate(
                        [
                            'quiz_id' => $quiz->id,
                            'question_text' => $qData['q'],
                        ],
                        [
                            'options' => $qData['options'],
                            'correct_answer' => $qData['ans'],
                            'explanation' => $qData['exp'],
                        ]
                    );
                }
            }
        }

        // ==========================================
        // 4. PROGRESS DATA FOR OMAR AND SARA
        // ==========================================
        // Omar has completed first 6 lessons (All 4 Quran + 2 Salah)
        for ($i = 0; $i < 6 && $i < count($allCreatedLessons); $i++) {
            $l = $allCreatedLessons[$i];
            Progress::updateOrCreate(
                ['child_id' => $omarChild->id, 'lesson_id' => $l->id],
                [
                    'is_completed' => true,
                    'completion_percentage' => 100,
                    'best_quiz_score' => ($i === 5) ? 60 : 100,
                    'quiz_failed_pending' => ($i === 5),
                ]
            );
        }

        // Sara has completed first 2 lessons (40 XP)
        for ($i = 0; $i < 2 && $i < count($allCreatedLessons); $i++) {
            $l = $allCreatedLessons[$i];
            Progress::updateOrCreate(
                ['child_id' => $saraChild->id, 'lesson_id' => $l->id],
                [
                    'is_completed' => true,
                    'completion_percentage' => 100,
                    'best_quiz_score' => 90,
                    'quiz_failed_pending' => false,
                ]
            );
        }
    }
}
