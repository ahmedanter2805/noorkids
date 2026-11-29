<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddChildRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'age' => ['required', 'integer', 'min:3', 'max:16'],
            'avatar' => ['nullable', 'string'],
        ];
    }
}
