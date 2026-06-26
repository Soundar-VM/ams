<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Schedule extends Model
{
    protected $fillable = ['slug', 'time_in', 'time_out'];

    public function employees(): BelongsToMany
    {
        return $this->belongsToMany(Employee::class, 'schedule_employees', 'schedule_id', 'emp_id');
    }
}
