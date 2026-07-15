<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\Leave;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeaveApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_updates_the_requested_leave(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $employee = Employee::create([
            'name' => 'Test Employee',
            'position' => 'Developer',
        ]);
        $leave = Leave::create([
            'emp_id' => $employee->id,
            'leave_date' => '2026-07-15',
            'leave_time' => '17:00:00',
            'type' => 1,
        ]);

        $response = $this->putJson("/api/leaves/{$leave->id}", [
            'type' => 2,
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('id', $leave->id)
            ->assertJsonPath('type', 2);
        $this->assertDatabaseHas('leaves', [
            'id' => $leave->id,
            'type' => 2,
        ]);
    }

    public function test_it_deletes_the_requested_leave(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $employee = Employee::create([
            'name' => 'Test Employee',
            'position' => 'Developer',
        ]);
        $leave = Leave::create([
            'emp_id' => $employee->id,
            'leave_date' => '2026-07-15',
            'leave_time' => '17:00:00',
            'type' => 1,
        ]);

        $this->deleteJson("/api/leaves/{$leave->id}")
            ->assertOk()
            ->assertJson(['message' => 'Leave deleted']);

        $this->assertDatabaseMissing('leaves', ['id' => $leave->id]);
    }

    public function test_it_rejects_an_unknown_leave_type(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $employee = Employee::create([
            'name' => 'Test Employee',
            'position' => 'Developer',
        ]);

        $this->postJson('/api/leaves', [
            'emp_id' => $employee->id,
            'leave_date' => '2026-07-15',
            'leave_time' => '17:00:00',
            'type' => 4,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('type');
    }
}
