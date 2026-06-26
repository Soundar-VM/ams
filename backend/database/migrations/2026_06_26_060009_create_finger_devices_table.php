<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('finger_devices', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('ip', 45);
            $table->string('serialNumber')->unique();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('finger_devices');
    }
};
