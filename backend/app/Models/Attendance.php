<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'uid',
        'emp_id',
        'state',
        'attendance_time',
        'attendance_date',
        'status',
        'type',
    ];

    protected $casts = [
        'state' => 'boolean',
        'status' => 'boolean',
        'attendance_date' => 'date',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'emp_id');
    }
}
