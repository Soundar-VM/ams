<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Check;
use App\Models\Employee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Attendance::with('employee:id,name,position');

        if ($empId = $request->query('emp_id')) {
            $query->where('emp_id', $empId);
        }
        if ($date = $request->query('date')) {
            $query->where('attendance_date', $date);
        }

        return response()->json(
            $query->orderByDesc('attendance_date')
                ->orderByDesc('attendance_time')
                ->paginate($request->integer('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'emp_id' => ['required', 'exists:employees,id'],
            'attendance_date' => ['required', 'date'],
            'attendance_time' => ['required'],
            'state' => ['boolean'],
            'status' => ['boolean'],
            'type' => ['integer', 'in:0,1'],
        ]);

        $attendance = Attendance::create($data);

        return response()->json($attendance->load('employee:id,name,position'), 201);
    }

    public function update(Request $request, Attendance $attendance): JsonResponse
    {
        $data = $request->validate([
            'attendance_date' => ['sometimes', 'date'],
            'attendance_time' => ['sometimes'],
            'state' => ['boolean'],
            'status' => ['boolean'],
            'type' => ['integer', 'in:0,1'],
        ]);

        $attendance->update($data);

        return response()->json($attendance->load('employee:id,name,position'));
    }

    public function destroy(Attendance $attendance): JsonResponse
    {
        $attendance->delete();

        return response()->json(['message' => 'Attendance deleted']);
    }

    /**
     * Check in / check out an employee, recording attendance + check rows.
     */
    public function check(Request $request): JsonResponse
    {
        $data = $request->validate([
            'emp_id' => ['required', 'exists:employees,id'],
        ]);

        return DB::transaction(function () use ($data): JsonResponse {
            $employee = Employee::query()->lockForUpdate()->findOrFail($data['emp_id']);
            $now = Carbon::now();

            $openCheck = Check::where('emp_id', $employee->id)
                ->whereNull('leave_time')
                ->latest('attendance_time')
                ->first();

            if ($openCheck) {
                $openCheck->update(['leave_time' => $now]);

                Attendance::create([
                    'emp_id' => $employee->id,
                    'attendance_date' => $now->toDateString(),
                    'attendance_time' => $now->toTimeString(),
                    'state' => true,
                    'status' => true,
                    'type' => 1,
                ]);

                return response()->json(['action' => 'check_out', 'check' => $openCheck]);
            }

            $check = Check::create([
                'emp_id' => $employee->id,
                'attendance_time' => $now,
            ]);

            Attendance::create([
                'emp_id' => $employee->id,
                'attendance_date' => $now->toDateString(),
                'attendance_time' => $now->toTimeString(),
                'state' => false,
                'status' => true,
                'type' => 0,
            ]);

            return response()->json(['action' => 'check_in', 'check' => $check], 201);
        });
    }
}
