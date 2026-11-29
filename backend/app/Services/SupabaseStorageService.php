<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SupabaseStorageService
{
    protected ?string $url;
    protected ?string $serviceKey;
    protected string $bucket;

    public function __construct()
    {
        $this->url = rtrim(env('SUPABASE_URL', 'https://upbwpworswetvoqqbayz.supabase.co'), '/');
        $this->serviceKey = env('SUPABASE_SERVICE_ROLE_KEY', '');
        $this->bucket = 'child-photos';
    }

    public function uploadFile(string $filePath, string $filename, string $mimeType): ?string
    {
        if (empty($this->serviceKey) || empty($this->url)) {
            Log::warning('Supabase storage credentials not configured. Using local fallback.');
            return '/storage/photos/' . $filename;
        }

        try {
            $fileContent = file_get_contents($filePath);
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->serviceKey,
                'apikey' => $this->serviceKey,
                'Content-Type' => $mimeType,
            ])->withBody($fileContent, $mimeType)
              ->post("{$this->url}/storage/v1/object/{$this->bucket}/{$filename}");

            if ($response->successful()) {
                return $this->getSignedUrl($filename);
            }

            Log::error('Supabase upload error: ' . $response->body());
            return '/storage/photos/' . $filename;
        } catch (\Exception $e) {
            Log::error('Supabase storage exception: ' . $e->getMessage());
            return '/storage/photos/' . $filename;
        }
    }

    public function getSignedUrl(string $filename, int $expiresIn = 604800): string
    {
        if (empty($this->serviceKey) || empty($this->url)) {
            return '/storage/photos/' . $filename;
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->serviceKey,
                'apikey' => $this->serviceKey,
                'Content-Type' => 'application/json',
            ])->post("{$this->url}/storage/v1/object/sign/{$this->bucket}/{$filename}", [
                'expiresIn' => $expiresIn,
            ]);

            if ($response->successful()) {
                $signedUrl = $response->json('signedURL');
                return "{$this->url}/storage/v1{$signedUrl}";
            }

            return "{$this->url}/storage/v1/object/public/{$this->bucket}/{$filename}";
        } catch (\Exception $e) {
            return '/storage/photos/' . $filename;
        }
    }

    public function deleteFile(string $filename): bool
    {
        if (empty($this->serviceKey) || empty($this->url)) {
            return true;
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->serviceKey,
                'apikey' => $this->serviceKey,
                'Content-Type' => 'application/json',
            ])->delete("{$this->url}/storage/v1/object/{$this->bucket}", [
                'prefixes' => [$filename],
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Supabase delete exception: ' . $e->getMessage());
            return false;
        }
    }
}
