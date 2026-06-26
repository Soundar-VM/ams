<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Employee extends Model
{
    protected $fillable = [
        'name',
        'position',
        'email',
        'pin_code',
        'permissions',
    ];

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'emp_id');
    }

    public function leaves(): HasMany
    {
        return $this->hasMany(Leave::class, 'emp_id');
    }

    public function latetimes(): HasMany
    {
        return $this->hasMany(Latetime::class, 'emp_id');
    }

    public function overtimes(): HasMany
    {
        return $this->hasMany(Overtime::class, 'emp_id');
    }

    public function checks(): HasMany
    {
        return $this->hasMany(Check::class, 'emp_id');
    }

    public function schedules(): BelongsToMany
    {
        return $this->belongsToMany(Schedule::class, 'schedule_employees', 'emp_id', 'schedule_id');
    }
}
