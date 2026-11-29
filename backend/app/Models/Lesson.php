<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lesson extends Model
{
    use HasFactory;

    protected $fillable = [
        'learning_path_id',
        'title',
        'arabic_text',
        'transliteration',
        'explanation',
        'challenge_prompt',
        'xp_reward',
        'order_index',
    ];

    protected $casts = [
        'xp_reward' => 'integer',
        'order_index' => 'integer',
    ];

    public function learningPath()
    {
        return $this->belongsTo(LearningPath::class);
    }

    public function quiz()
    {
        return $this->hasOne(Quiz::class);
    }

    public function progress()
    {
        return $this->hasMany(Progress::class);
    }

    public function recitationAttempts()
    {
        return $this->hasMany(RecitationAttempt::class);
    }
}
