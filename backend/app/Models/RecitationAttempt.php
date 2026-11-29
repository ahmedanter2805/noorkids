<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RecitationAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'child_id',
        'lesson_id',
        'score',
        'transcript',
    ];

    protected $casts = [
        'score' => 'integer',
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
