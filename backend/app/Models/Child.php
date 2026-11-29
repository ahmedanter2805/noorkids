<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Child extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'parent_profile_id',
        'age',
        'avatar',
        'photo_path',
        'photo_consent',
        'xp',
        'level',
        'streak',
    ];

    protected $casts = [
        'photo_consent' => 'boolean',
        'age' => 'integer',
        'xp' => 'integer',
        'level' => 'integer',
        'streak' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function parentProfile()
    {
        return $this->belongsTo(ParentProfile::class);
    }

    public function progress()
    {
        return $this->hasMany(Progress::class);
    }

    public function badges()
    {
        return $this->belongsToMany(Badge::class, 'badge_child')
            ->withPivot('unlocked_at')
            ->withTimestamps();
    }

    public function recitationAttempts()
    {
        return $this->hasMany(RecitationAttempt::class);
    }
}
