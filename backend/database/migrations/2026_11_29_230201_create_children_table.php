<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('children', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('parent_profile_id')->nullable()->constrained('parent_profiles')->onDelete('set null');
            $table->integer('age')->default(7);
            $table->string('avatar')->default('star-kid');
            $table->string('photo_path')->nullable();
            $table->boolean('photo_consent')->default(false);
            $table->integer('xp')->default(0);
            $table->integer('level')->default(1);
            $table->integer('streak')->default(1);
            $table->string('last_active_day')->nullable(); // YYYY-MM-DD
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('children');
    }
};
