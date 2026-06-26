<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FingerDevice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FingerDeviceController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(FingerDevice::orderByDesc('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'ip' => ['required', 'string', 'max:45'],
            'serialNumber' => ['required', 'string', 'max:255', 'unique:finger_devices,serialNumber'],
        ]);

        $device = FingerDevice::create($data);

        return response()->json($device, 201);
    }

    public function update(Request $request, FingerDevice $fingerDevice): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'ip' => ['sometimes', 'required', 'string', 'max:45'],
            'serialNumber' => ['sometimes', 'required', 'string', 'max:255', 'unique:finger_devices,serialNumber,'.$fingerDevice->id],
        ]);

        $fingerDevice->update($data);

        return response()->json($fingerDevice);
    }

    public function destroy(FingerDevice $fingerDevice): JsonResponse
    {
        $fingerDevice->delete();

        return response()->json(['message' => 'Device deleted']);
    }
}
