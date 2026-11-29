<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_paths', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('category', ['QURAN', 'SALAH', 'RAMADAN', 'ISLAMIC_STORIES', 'MUSLIM_CHARACTER']);
            $table->text('description');
            $table->string('icon')->default('BookOpen');
            $table->string('color_theme')->default('teal');
            $table->boolean('is_published')->default(true);
            $table->integer('order_index')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_paths');
    }
};
