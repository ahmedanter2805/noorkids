<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChildController;
use App\Http\Controllers\Api\LearningPathController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\ParentController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\RecitationController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Learning paths & lessons (viewable publicly or by authenticated users)
Route::get('/paths', [LearningPathController::class, 'index']);
Route::get('/paths/{id}', [LearningPathController::class, 'show']);
Route::get('/lessons/{id}', [LessonController::class, 'show']);
Route::get('/quizzes/{id}', [QuizController::class, 'show']);

// Protected routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // CHILD role routes
    Route::middleware('role:CHILD')->group(function () {
        Route::get('/child/dashboard', [ChildController::class, 'dashboard']);
        Route::get('/child/badges', [ChildController::class, 'badges']);
        Route::get('/child/recommendation', [ChildController::class, 'recommendation']);
        Route::post('/lessons/{id}/complete', [LessonController::class, 'complete']);
        Route::post('/quizzes/{id}/submit', [QuizController::class, 'submit']);
        Route::post('/child/recitations', [RecitationController::class, 'store']);
    });

    // PARENT role routes
    Route::middleware('role:PARENT')->group(function () {
        Route::get('/parent/overview', [ParentController::class, 'overview']);
        Route::get('/parent/children/{id}', [ParentController::class, 'childDetail']);
        Route::post('/parent/children', [ParentController::class, 'addChild']);
        Route::post('/parent/children/{id}/photo', [ParentController::class, 'uploadPhoto']);
        Route::delete('/parent/children/{id}/photo', [ParentController::class, 'deletePhoto']);
    });

    // ADMIN role routes
    Route::middleware('role:ADMIN')->prefix('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        Route::get('/paths', [AdminController::class, 'paths']);
        Route::post('/paths', [AdminController::class, 'storePath']);
        Route::get('/lessons', [AdminController::class, 'lessons']);
        Route::post('/lessons', [AdminController::class, 'storeLesson']);
    });
});
