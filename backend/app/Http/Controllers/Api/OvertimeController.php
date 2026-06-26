<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Overtime;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OvertimeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Overtime::with('employee:id,name,position');

        if ($empId = $request->query('emp_id')) {
            $query->where('emp_id', $empId);
        }

        return response()->json(
            $query->orderByDesc('overtime_date')->paginate($request->integer('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'emp_id' => ['required', 'exists:employees,id'],
            'duration' => ['required'],
            'overtime_date' => ['required', 'date'],
        ]);

        $overtime = Overtime::create($data);

        return response()->json($overtime->load('employee:id,name,position'), 201);
    }

    public function destroy(Overtime $overtime): JsonResponse
    {
        $overtime->delete();

        return response()->json(['message' => 'Overtime deleted']);
    }
}
