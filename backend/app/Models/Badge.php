<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Badge extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'icon',
        'required_value',
        'condition_type',
    ];

    protected $casts = [
        'required_value' => 'integer',
    ];

    public function children()
    {
        return $this->belongsToMany(Child::class, 'badge_child')
            ->withPivot('unlocked_at')
            ->withTimestamps();
    }
}
