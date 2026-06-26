<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Latetime extends Model
{
    protected $fillable = ['emp_id', 'duration', 'latetime_date'];

    protected $casts = [
        'latetime_date' => 'date',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'emp_id');
    }
}
