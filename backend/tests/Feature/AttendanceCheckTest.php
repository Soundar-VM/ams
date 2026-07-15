<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AttendanceCheckTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_it_toggles_check_in_and_check_out_consistently(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $employee = Employee::create([
            'name' => 'Test Employee',
            'position' => 'Developer',
        ]);

        Carbon::setTestNow('2026-07-15 09:00:00');

        $this->postJson('/api/attendances/check', ['emp_id' => $employee->id])
            ->assertCreated()
            ->assertJsonPath('action', 'check_in');

        $this->assertDatabaseHas('checks', [
            'emp_id' => $employee->id,
            'leave_time' => null,
        ]);
        $checkIn = Attendance::where('emp_id', $employee->id)->where('type', 0)->firstOrFail();
        $this->assertSame('2026-07-15', $checkIn->attendance_date->toDateString());
        $this->assertSame('09:00:00', $checkIn->attendance_time);

        Carbon::setTestNow('2026-07-15 17:00:00');

        $this->postJson('/api/attendances/check', ['emp_id' => $employee->id])
            ->assertOk()
            ->assertJsonPath('action', 'check_out');

        $this->assertDatabaseCount('checks', 1);
        $this->assertDatabaseMissing('checks', [
            'emp_id' => $employee->id,
            'leave_time' => null,
        ]);
        $checkOut = Attendance::where('emp_id', $employee->id)->where('type', 1)->firstOrFail();
        $this->assertSame('2026-07-15', $checkOut->attendance_date->toDateString());
        $this->assertSame('17:00:00', $checkOut->attendance_time);
    }

    public function test_it_rejects_an_unknown_attendance_type(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $employee = Employee::create([
            'name' => 'Test Employee',
            'position' => 'Developer',
        ]);

        $this->postJson('/api/attendances', [
            'emp_id' => $employee->id,
            'attendance_date' => '2026-07-15',
            'attendance_time' => '09:00:00',
            'type' => 2,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('type');
    }
}
