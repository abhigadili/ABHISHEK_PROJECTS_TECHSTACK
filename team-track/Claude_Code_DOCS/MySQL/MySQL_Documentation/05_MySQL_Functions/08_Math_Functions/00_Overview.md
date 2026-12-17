# MySQL Math Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/ |
| **Category** | MySQL Math Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This hub page introduces the MySQL math functions that are used most often and points to tutorials with
practical examples. It consists of a single reference table of function names and short descriptions.

## Math function reference
| Name | What it does |
|---|---|
| ABS() | Absolute value of a number |
| CEIL() | Smallest integer that is greater than or equal to the input number (n) |
| FLOOR() | Largest integer that is not greater than the argument |
| MOD() | Remainder after dividing one number by another |
| ROUND() | Rounds a number to a given number of decimal places |
| TRUNCATE() | Cuts a number down to a given number of decimal places (no rounding) |
| ACOS(n) | Arc cosine of n; NULL if n is outside the range -1 to 1 |
| ASIN(n) | Arc sine of n (the value whose sine is n); NULL if n is outside -1 to 1 |
| ATAN() | Arc tangent of n |
| ATAN2(n,m), ATAN(m,n) | Arc tangent of the two arguments n and m |
| CONV(n,from_base,to_base) | Converts a number from one number base to another |
| COS(n) | Cosine of n, with n in radians |
| COT(n) | Cotangent of n |
| CRC32() | Cyclic redundancy check value, returned as a 32-bit unsigned value |
| DEGREES(n) | Converts n from radians to degrees |
| EXP(n) | e raised to the power of n |
| LN(n) | Natural logarithm of n |
| LOG(n) | Natural logarithm of the first argument |
| LOG10() | Base-10 logarithm of the argument |
| LOG2() | Base-2 logarithm of the argument |
| PI() | The value of pi |
| POW() | Argument raised to the given power |
| POWER() | Argument raised to the given power (same as `POW()`) |
| RADIANS() | Converts the argument to radians |
| RAND() | Random floating-point value between 0 and 1 |
| SIGN(n) | Sign of n: -1, 0 or 1 for negative, zero or positive n |
| SIN(n) | Sine of n |
| SQRT(n) | Square root of n |
| TAN(n) | Tangent of n |

## Tutorials in this section (in order)
1. MySQL ABS Function - `001_mysql_abs_function.md`
2. MySQL CEIL Function - `002_mysql_ceil.md`
3. MySQL FLOOR Function - `003_mysql_floor_function.md`
4. MySQL MOD Function - `004_mysql_mod.md`
5. MySQL ROUND Function - `005_mysql_round_function.md`
6. MySQL TRUNCATE Function - `006_mysql_truncate.md`
7. MySQL RAND() Function - `007_mysql_rand.md`

## Key takeaways
- MySQL offers functions for absolute values, rounding (`CEIL`, `FLOOR`, `ROUND`, `TRUNCATE`), remainders,
  trigonometry, logarithms, powers, base conversion and random numbers.
- Trigonometric functions work in radians; use `DEGREES()` / `RADIANS()` to convert.
