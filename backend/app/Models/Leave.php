<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Leave extends Model
{
    protected $fillable = [
        'uid',
        'emp_id',
        'state',
        'leave_time',
        'leave_date',
        'status',
        'type',
    ];

    protected $casts = [
        'state' => 'boolean',
        'status' => 'boolean',
        'leave_date' => 'date',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'emp_id');
    }
}
