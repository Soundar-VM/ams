<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Leave;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Leave::with('employee:id,name,position');

        if ($empId = $request->query('emp_id')) {
            $query->where('emp_id', $empId);
        }

        return response()->json(
            $query->orderByDesc('leave_date')->paginate($request->integer('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'emp_id' => ['required', 'exists:employees,id'],
            'leave_date' => ['required', 'date'],
            'leave_time' => ['required'],
            'state' => ['boolean'],
            'status' => ['boolean'],
            'type' => ['integer', 'between:1,3'],
        ]);

        $leave = Leave::create($data);

        return response()->json($leave->load('employee:id,name,position'), 201);
    }

    public function update(Request $request, Leave $leave): JsonResponse
    {
        $data = $request->validate([
            'leave_date' => ['sometimes', 'date'],
            'leave_time' => ['sometimes'],
            'state' => ['boolean'],
            'status' => ['boolean'],
            'type' => ['integer', 'between:1,3'],
        ]);

        $leave->update($data);

        return response()->json($leave->load('employee:id,name,position'));
    }

    public function destroy(Leave $leave): JsonResponse
    {
        $leave->delete();

        return response()->json(['message' => 'Leave deleted']);
    }
}
