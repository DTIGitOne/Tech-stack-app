<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;

Route::get('/health', function () {
    return response()->json(['status' => 'healthy', 'service' => 'laravel-api']);
});

Route::middleware(['tenant'])->group(function () {
    Route::get('/tasks', function (Request $request) {
        $tenantId = $request->header('X-Tenant-Id', 'default');
        $tasks = DB::table('tasks')
            ->where('tenant_id', $tenantId)
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($tasks);
    });

    Route::post('/tasks', function (Request $request) {
        $tenantId = $request->header('X-Tenant-Id', 'default');
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string'
        ]);

        $id = DB::table('tasks')->insertGetId([
            'tenant_id' => $tenantId,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $task = DB::table('tasks')->where('id', $id)->first();
        return response()->json($task, 201);
    });

    Route::delete('/tasks/{id}', function (Request $request, $id) {
        $tenantId = $request->header('X-Tenant-Id', 'default');
        DB::table('tasks')
            ->where('id', $id)
            ->where('tenant_id', $tenantId)
            ->delete();
        return response()->noContent();
    });
});