<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Progress extends Model
{
    use HasFactory;

    protected $table = 'progress';

    protected $fillable = [
        'child_id',
        'lesson_id',
        'is_completed',
        'completion_percentage',
        'best_quiz_score',
        'quiz_failed_pending',
    ];

    protected $casts = [
        'is_completed' => 'boolean',
        'completion_percentage' => 'integer',
        'best_quiz_score' => 'integer',
        'quiz_failed_pending' => 'boolean',
    ];

    public function child()
    {
        return $this->belongsTo(Child::class);
    }

    public function lesson()
    {
        return $this->belongsTo(Lesson::class);
    }
}
