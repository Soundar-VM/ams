<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Schedule::withCount('employees')->orderBy('slug')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'unique:schedules,slug'],
            'time_in' => ['required'],
            'time_out' => ['required'],
        ]);

        $schedule = Schedule::create($data);

        return response()->json($schedule, 201);
    }

    public function show(Schedule $schedule): JsonResponse
    {
        return response()->json($schedule->load('employees:id,name,position'));
    }

    public function update(Request $request, Schedule $schedule): JsonResponse
    {
        $data = $request->validate([
            'slug' => ['sometimes', 'required', 'string', 'max:255', 'unique:schedules,slug,'.$schedule->id],
            'time_in' => ['sometimes', 'required'],
            'time_out' => ['sometimes', 'required'],
        ]);

        $schedule->update($data);

        return response()->json($schedule);
    }

    public function destroy(Schedule $schedule): JsonResponse
    {
        $schedule->delete();

        return response()->json(['message' => 'Schedule deleted']);
    }

    public function assign(Request $request, Schedule $schedule): JsonResponse
    {
        $data = $request->validate([
            'employee_ids' => ['required', 'array'],
            'employee_ids.*' => ['exists:employees,id'],
        ]);

        $schedule->employees()->sync($data['employee_ids']);

        return response()->json($schedule->load('employees:id,name,position'));
    }
}
