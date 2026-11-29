<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RecitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'lesson_id' => ['required', 'exists:lessons,id'],
            'score' => ['required', 'integer', 'min:0', 'max:100'],
            'transcript' => ['nullable', 'string'],
        ];
    }
}
