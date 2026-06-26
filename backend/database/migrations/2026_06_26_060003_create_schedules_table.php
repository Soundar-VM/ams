<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->time('time_in');
            $table->time('time_out');
            $table->timestamps();
        });

        Schema::create('schedule_employees', function (Blueprint $table) {
            $table->foreignId('emp_id')->constrained('employees')->onDelete('cascade');
            $table->foreignId('schedule_id')->constrained('schedules')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedule_employees');
        Schema::dropIfExists('schedules');
    }
};
