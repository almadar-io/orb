## What this file is for
Lines: 1-64
This small child module of sys.rs reads power state from the Linux sysfs files: battery, AC power and thermal zones. It starts with use super::* for the parent's helpers: dir_names, read_f64, read_trimmed, object, num, text and unsupported. All three functions are pub(super), and sys.rs calls them from its answer match once the power-state grant is checked.

POWER_SUPPLY is a pub(super) const holding the sysfs directory, shared by two functions. battery_status lists the directory and finds the first entry whose name starts with BAT, using iter().find with a let-else. With no battery it answers a normal object that says present is false, so a desktop is not an error. Otherwise it reads the capacity, which must exist or the call is unsupported, and maps the raw status text through a match onto a fixed set of words: charging, discharging, full, not_charging and unknown.

## Time to empty and full
Lines: 31-64
The rate is power_now or, failing that, current_now, using Option::or_else. Which pair of files gives the remaining amount depends on which rate file exists: energy_now and energy_full with power, charge_now and charge_full with current. The closure named hours takes an optional amount and the rate and gives a rounded number of seconds only when both are present and the rate is positive, else Value::Null. Despite its name it multiplies by 3600, so the result is in seconds. timeToEmpty is computed only while discharging, and timeToFull only while charging from the gap between full and now.

## AC and thermal
Lines: 66-103
ac_power scans every supply, counts the ones of type Mains and ORs together their online flag with the |= operator. With no mains supply it answers unsupported with a reason, instead of guessing that the machine is on battery. thermal_zones scans the thermal directory for names starting with thermal_zone, skips any zone without a readable temperature, and divides the milli-degree value by 1000. The result is an object with a zones array.
