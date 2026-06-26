<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leaves', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('uid')->default(0);
            $table->foreignId('emp_id')->constrained('employees')->onDelete('cascade');
            $table->boolean('state')->default(false);
            $table->time('leave_time');
            $table->date('leave_date');
            $table->boolean('status')->default(true);
            $table->unsignedTinyInteger('type')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leaves');
    }
};
