<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Latetime;
use App\Models\Leave;
use App\Models\Overtime;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = Carbon::today()->toDateString();

        return response()->json([
            'employees' => Employee::count(),
            'present_today' => Attendance::where('attendance_date', $today)->distinct('emp_id')->count('emp_id'),
            'leaves_today' => Leave::where('leave_date', $today)->distinct('emp_id')->count('emp_id'),
            'late_today' => Latetime::where('latetime_date', $today)->count(),
            'overtime_today' => Overtime::where('overtime_date', $today)->count(),
            'recent_attendances' => Attendance::with('employee:id,name,position')
                ->latest()
                ->limit(10)
                ->get(),
            'attendance_trend' => Attendance::selectRaw('attendance_date as date, count(*) as total')
                ->where('attendance_date', '>=', Carbon::today()->subDays(6)->toDateString())
                ->groupBy('attendance_date')
                ->orderBy('attendance_date')
                ->get(),
        ]);
    }
}
