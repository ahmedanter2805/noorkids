<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        if (!$user || $user->role !== $role) {
            return response()->json([
                'message' => 'Forbidden: You do not have the required role to access this resource.',
                'required_role' => $role,
                'user_role' => $user ? $user->role : null,
            ], 403);
        }

        return $next($request);
    }
}
