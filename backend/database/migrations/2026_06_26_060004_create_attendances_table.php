<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('uid')->default(0);
            $table->foreignId('emp_id')->constrained('employees')->onDelete('cascade');
            $table->boolean('state')->default(false);
            $table->time('attendance_time');
            $table->date('attendance_date');
            $table->boolean('status')->default(true);
            $table->unsignedTinyInteger('type')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
