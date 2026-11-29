<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\Child;
use App\Models\ParentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::create([
            'full_name' => $validated['full_name'],
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
        ]);

        if ($user->role === 'CHILD') {
            Child::create([
                'user_id' => $user->id,
                'age' => $validated['age'] ?? 8,
                'avatar' => '👦',
                'xp' => 0,
                'level' => 1,
                'streak' => 1,
            ]);
        } elseif ($user->role === 'PARENT') {
            ParentProfile::create([
                'user_id' => $user->id,
                'phone_number' => $validated['phone_number'] ?? null,
            ]);
        }

        $token = $user->createToken('noorkids-auth')->plainTextToken;

        return response()->json([
            'message' => 'Account registered successfully',
            'token' => $token,
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = User::where('email', strtolower($validated['email']))->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password',
            ], 401);
        }

        $token = $user->createToken('noorkids-auth')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'token' => $token,
            'user' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->formatUser($request->user()),
        ]);
    }

    private function formatUser(User $user): array
    {
        $data = [
            'id' => $user->id,
            'full_name' => $user->full_name,
            'email' => $user->email,
            'role' => $user->role,
        ];

        if ($user->isChild()) {
            $child = $user->child;
            $data['child'] = $child ? [
                'id' => $child->id,
                'age' => $child->age,
                'avatar' => $child->avatar,
                'photo_path' => $child->photo_path,
                'photo_consent' => $child->photo_consent,
                'xp' => $child->xp,
                'level' => $child->level,
                'streak' => $child->streak,
            ] : null;
        } elseif ($user->isParent()) {
            $parent = $user->parentProfile;
            $data['parent'] = $parent ? [
                'id' => $parent->id,
                'phone_number' => $parent->phone_number,
                'children_count' => $parent->children()->count(),
            ] : null;
        }

        return $data;
    }
}
