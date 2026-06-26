<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Latetime;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LatetimeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Latetime::with('employee:id,name,position');

        if ($empId = $request->query('emp_id')) {
            $query->where('emp_id', $empId);
        }

        return response()->json(
            $query->orderByDesc('latetime_date')->paginate($request->integer('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'emp_id' => ['required', 'exists:employees,id'],
            'duration' => ['required'],
            'latetime_date' => ['required', 'date'],
        ]);

        $latetime = Latetime::create($data);

        return response()->json($latetime->load('employee:id,name,position'), 201);
    }

    public function destroy(Latetime $latetime): JsonResponse
    {
        $latetime->delete();

        return response()->json(['message' => 'Latetime deleted']);
    }
}
