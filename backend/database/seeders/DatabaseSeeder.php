<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Leave;
use App\Models\Latetime;
use App\Models\Overtime;
use App\Models\Role;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@ams.com'],
            ['name' => 'Admin', 'password' => Hash::make('password')]
        );

        $adminRole = Role::updateOrCreate(
            ['slug' => 'admin'],
            ['name' => 'Administrator']
        );

        $admin->roles()->syncWithoutDetaching([$adminRole->id]);

        $schedules = collect([
            ['slug' => 'morning', 'time_in' => '09:00:00', 'time_out' => '17:00:00'],
            ['slug' => 'evening', 'time_in' => '13:00:00', 'time_out' => '21:00:00'],
        ])->map(fn ($s) => Schedule::updateOrCreate(['slug' => $s['slug']], $s));

        if (Employee::count() > 0) {
            return;
        }

        $positions = ['Developer', 'Designer', 'Manager', 'QA Engineer', 'HR', 'Accountant'];

        for ($i = 1; $i <= 12; $i++) {
            $employee = Employee::create([
                'name' => "Employee {$i}",
                'position' => $positions[array_rand($positions)],
                'email' => "employee{$i}@ams.com",
                'pin_code' => str_pad((string) (1000 + $i), 4, '0', STR_PAD_LEFT),
            ]);

            $employee->schedules()->attach($schedules->random()->id);

            for ($d = 0; $d < 5; $d++) {
                $date = Carbon::today()->subDays($d);

                Attendance::create([
                    'emp_id' => $employee->id,
                    'attendance_date' => $date->toDateString(),
                    'attendance_time' => sprintf('%02d:%02d:00', rand(8, 9), rand(0, 59)),
                    'state' => false,
                    'status' => true,
                    'type' => 0,
                ]);

                if (rand(0, 3) === 0) {
                    Latetime::create([
                        'emp_id' => $employee->id,
                        'duration' => sprintf('00:%02d:00', rand(5, 45)),
                        'latetime_date' => $date->toDateString(),
                    ]);
                }

                if (rand(0, 4) === 0) {
                    Overtime::create([
                        'emp_id' => $employee->id,
                        'duration' => sprintf('0%d:00:00', rand(1, 3)),
                        'overtime_date' => $date->toDateString(),
                    ]);
                }
            }

            if (rand(0, 2) === 0) {
                Leave::create([
                    'emp_id' => $employee->id,
                    'leave_date' => Carbon::today()->subDays(rand(0, 4))->toDateString(),
                    'leave_time' => '17:00:00',
                    'state' => false,
                    'status' => true,
                    'type' => 1,
                ]);
            }
        }
    }
}
