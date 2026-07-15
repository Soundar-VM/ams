<?php

use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\FingerDeviceController;
use App\Http\Controllers\Api\LatetimeController;
use App\Http\Controllers\Api\LeaveController;
use App\Http\Controllers\Api\OvertimeController;
use App\Http\Controllers\Api\ScheduleController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::apiResource('employees', EmployeeController::class);

    Route::get('attendances', [AttendanceController::class, 'index']);
    Route::post('attendances', [AttendanceController::class, 'store']);
    Route::put('attendances/{attendance}', [AttendanceController::class, 'update']);
    Route::delete('attendances/{attendance}', [AttendanceController::class, 'destroy']);
    Route::post('attendances/check', [AttendanceController::class, 'check']);

    Route::apiResource('leaves', LeaveController::class)
        ->parameters(['leaves' => 'leave'])
        ->except(['show']);
    Route::apiResource('latetimes', LatetimeController::class)->only(['index', 'store', 'destroy']);
    Route::apiResource('overtimes', OvertimeController::class)->only(['index', 'store', 'destroy']);

    Route::apiResource('schedules', ScheduleController::class);
    Route::post('schedules/{schedule}/assign', [ScheduleController::class, 'assign']);

    Route::apiResource('finger-devices', FingerDeviceController::class)
        ->parameters(['finger-devices' => 'fingerDevice'])
        ->except(['show']);
});
