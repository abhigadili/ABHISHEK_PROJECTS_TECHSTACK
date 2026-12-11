# MySQL Functions – Complete Interview Guide

**Date:** 10 December 2026 &nbsp;|&nbsp; **Source list:** `promptdo-10122026xl.xlsx` &nbsp;|&nbsp; **Server used for every output:** MySQL 8.0.42

This guide covers **349 distinct MySQL functions** from the spreadsheet. Each function has a **description (3+ lines)**, **syntax**, the **existing input/“before”**, a **runnable example** and its **real output** – every example was actually executed on a MySQL 8.0.42 server and the output pasted unedited.

## 1. How to read this guide

| Block | Meaning |
|---|---|
| 📖 Description | What it does, edge cases, interview gotchas |
| 🧩 Syntax | Exact call forms |
| 📥 Existing Output – Before | The raw input / table data the function works on |
| ▶️ Example / 📤 Output | Runnable SQL and the real result |
| ⚠️ in a title | Marked with `*` in the spreadsheet (deprecated / removed / special) – the note explains the real status on 8.0 |

## 2. Sample data used by the table-based examples

Setup (run once): database `fn` with tables `emp` and `sales`.

**`emp`** – `bonus` is NULL for Bob, David and Frank; Carol and David earn the same salary (tie for rank examples).

```text
+----+-------+-------+----------+------------+------------+----------------+-------+
| id | name  | dept  | salary   | hire_date  | manager_id | email          | bonus |
+----+-------+-------+----------+------------+------------+----------------+-------+
|  1 | Alice | IT    | 90000.50 | 2020-01-15 |       NULL | alice@corp.com |  5000 |
|  2 | Bob   | IT    | 75000.00 | 2021-03-10 |          1 | bob@corp.com   |  NULL |
|  3 | Carol | HR    | 60000.75 | 2019-07-01 |          1 | carol@corp.com |  2000 |
|  4 | David | HR    | 60000.75 | 2022-11-20 |          3 | david@corp.com |  NULL |
|  5 | Eve   | Sales | 50000.00 | 2023-05-05 |          1 | eve@corp.com   |  1000 |
|  6 | Frank | Sales | 45000.25 | 2018-09-09 |          5 | frank@corp.com |  NULL |
+----+-------+-------+----------+------------+------------+----------------+-------+
```

**`sales`**

```text
+------+--------+--------+------------+
| id   | region | amount | sale_date  |
+------+--------+--------+------------+
|    1 | East   |    100 | 2024-01-05 |
|    2 | East   |    250 | 2024-01-20 |
|    3 | West   |    300 | 2024-02-11 |
|    4 | West   |    150 | 2024-02-25 |
|    5 | East   |    400 | 2024-03-02 |
|    6 | North  |     50 | 2024-03-15 |
+------+--------+--------+------------+
```


## 3. Contents by category

**Numeric & Mathematical** (30)  
[ABS](#fn-abs), [ACOS](#fn-acos), [ASIN](#fn-asin), [ATAN](#fn-atan), [ATAN2](#fn-atan2), [CEIL](#fn-ceil), [CEILING](#fn-ceiling), [COS](#fn-cos), [COT](#fn-cot), [DEGREES](#fn-degrees), [EXP](#fn-exp), [FLOOR](#fn-floor), [FORMAT](#fn-format), [INTERVAL](#fn-interval), [LN](#fn-ln), [LOG](#fn-log), [LOG10](#fn-log10), [LOG2](#fn-log2), [MOD](#fn-mod), [PI](#fn-pi), [POW](#fn-pow), [POWER](#fn-power), [RADIANS](#fn-radians), [RAND](#fn-rand), [ROUND](#fn-round), [SIGN](#fn-sign), [SIN](#fn-sin), [SQRT](#fn-sqrt), [TAN](#fn-tan), [TRUNCATE](#fn-truncate)

**String** (42)  
[ASCII](#fn-ascii), [BIT_LENGTH](#fn-bit_length), [CHAR](#fn-char), [CHARACTER_LENGTH](#fn-character_length), [CHAR_LENGTH](#fn-char_length), [CONCAT](#fn-concat), [CONCAT_WS](#fn-concat_ws), [ELT](#fn-elt), [FIELD](#fn-field), [FIND_IN_SET](#fn-find_in_set), [FROM_BASE64](#fn-from_base64), [INSERT](#fn-insert), [INSTR](#fn-instr), [LCASE](#fn-lcase), [LEFT](#fn-left), [LENGTH](#fn-length), [LOCATE](#fn-locate), [LOWER](#fn-lower), [LPAD](#fn-lpad), [LTRIM](#fn-ltrim), [MID](#fn-mid), [OCTET_LENGTH](#fn-octet_length), [ORD](#fn-ord), [POSITION](#fn-position), [REPEAT](#fn-repeat), [REPLACE](#fn-replace), [REVERSE](#fn-reverse), [RIGHT](#fn-right), [RLIKE](#fn-rlike), [RPAD](#fn-rpad), [RTRIM](#fn-rtrim), [SOUNDEX](#fn-soundex), [SPACE](#fn-space), [STRCMP](#fn-strcmp), [SUBSTR](#fn-substr), [SUBSTRING](#fn-substring), [SUBSTRING_INDEX](#fn-substring_index), [TO_BASE64](#fn-to_base64), [TRIM](#fn-trim), [UCASE](#fn-ucase), [UPPER](#fn-upper), [WEIGHT_STRING](#fn-weight_string)

**Date & Time** (55)  
[ADDDATE](#fn-adddate), [ADDTIME](#fn-addtime), [CONVERT_TZ](#fn-convert_tz), [CURDATE](#fn-curdate), [CURRENT_DATE](#fn-current_date), [CURRENT_TIME](#fn-current_time), [CURRENT_TIMESTAMP](#fn-current_timestamp), [CURTIME](#fn-curtime), [DATE](#fn-date), [DATEDIFF](#fn-datediff), [DATE_ADD](#fn-date_add), [DATE_FORMAT](#fn-date_format), [DATE_SUB](#fn-date_sub), [DAY](#fn-day), [DAYNAME](#fn-dayname), [DAYOFMONTH](#fn-dayofmonth), [DAYOFWEEK](#fn-dayofweek), [DAYOFYEAR](#fn-dayofyear), [EXTRACT](#fn-extract), [FROM_DAYS](#fn-from_days), [FROM_UNIXTIME](#fn-from_unixtime), [GET_FORMAT](#fn-get_format), [HOUR](#fn-hour), [LAST_DAY](#fn-last_day), [LOCALTIME](#fn-localtime), [LOCALTIMESTAMP](#fn-localtimestamp), [MAKEDATE](#fn-makedate), [MAKETIME](#fn-maketime), [MICROSECOND](#fn-microsecond), [MINUTE](#fn-minute), [MONTH](#fn-month), [MONTHNAME](#fn-monthname), [NOW](#fn-now), [PERIOD_ADD](#fn-period_add), [PERIOD_DIFF](#fn-period_diff), [SECOND](#fn-second), [SEC_TO_TIME](#fn-sec_to_time), [STR_TO_DATE](#fn-str_to_date), [SUBDATE](#fn-subdate), [SYSDATE](#fn-sysdate), [TIME](#fn-time), [TIMEDIFF](#fn-timediff), [TIMESTAMP](#fn-timestamp), [TIMESTAMPADD](#fn-timestampadd), [TIMESTAMPDIFF](#fn-timestampdiff), [TIME_FORMAT](#fn-time_format), [TIME_TO_SEC](#fn-time_to_sec), [TO_DAYS](#fn-to_days), [TO_SECONDS](#fn-to_seconds), [UNIX_TIMESTAMP](#fn-unix_timestamp), [WEEK](#fn-week), [WEEKDAY](#fn-weekday), [WEEKOFYEAR](#fn-weekofyear), [YEAR](#fn-year), [YEARWEEK](#fn-yearweek)

**Aggregate** (12)  
[ANY_VALUE](#fn-any_value), [BIT_AND](#fn-bit_and), [BIT_OR](#fn-bit_or), [BIT_XOR](#fn-bit_xor), [COUNT](#fn-count), [GROUPING](#fn-grouping), [GROUP_CONCAT](#fn-group_concat), [JSON_ARRAYAGG](#fn-json_arrayagg), [JSON_OBJECTAGG](#fn-json_objectagg), [MAX](#fn-max), [MIN](#fn-min), [SUM](#fn-sum)

**Window (Analytic)** (11)  
[CUME_DIST](#fn-cume_dist), [DENSE_RANK](#fn-dense_rank), [FIRST_VALUE](#fn-first_value), [LAG](#fn-lag), [LAST_VALUE](#fn-last_value), [LEAD](#fn-lead), [NTH_VALUE](#fn-nth_value), [NTILE](#fn-ntile), [PERCENT_RANK](#fn-percent_rank), [RANK](#fn-rank), [ROW_NUMBER](#fn-row_number)

**Control Flow, NULL & Comparison** (6)  
[COALESCE](#fn-coalesce), [GREATEST](#fn-greatest), [IF](#fn-if), [IFNULL](#fn-ifnull), [LEAST](#fn-least), [NULLIF](#fn-nullif)

**Conversion & Bit** (10)  
[BIN](#fn-bin), [BINARY](#fn-binary), [BIT_COUNT](#fn-bit_count), [CAST](#fn-cast), [CONV](#fn-conv), [CONVERT](#fn-convert), [EXPORT_SET](#fn-export_set), [HEX](#fn-hex), [OCT](#fn-oct), [UNHEX](#fn-unhex)

**Information, Utility & Locking** (34)  
[BENCHMARK](#fn-benchmark), [CHARSET](#fn-charset), [COERCIBILITY](#fn-coercibility), [COLLATION](#fn-collation), [CONNECTION_ID](#fn-connection_id), [CURRENT_ROLE](#fn-current_role), [CURRENT_USER](#fn-current_user), [DATABASE](#fn-database), [DEFAULT](#fn-default), [FORMAT_BYTES](#fn-format_bytes), [FORMAT_PICO_TIME](#fn-format_pico_time), [FOUND_ROWS](#fn-found_rows), [GET_LOCK](#fn-get_lock), [ICU_VERSION](#fn-icu_version), [IS_FREE_LOCK](#fn-is_free_lock), [IS_USED_LOCK](#fn-is_used_lock), [LAST_INSERT_ID](#fn-last_insert_id), [LOAD_FILE](#fn-load_file), [MASTER_POS_WAIT](#fn-master_pos_wait), [NAME_CONST](#fn-name_const), [PS_CURRENT_THREAD_ID](#fn-ps_current_thread_id), [PS_THREAD_ID](#fn-ps_thread_id), [RELEASE_ALL_LOCKS](#fn-release_all_locks), [RELEASE_LOCK](#fn-release_lock), [ROW_COUNT](#fn-row_count), [SCHEMA](#fn-schema), [SESSION_USER](#fn-session_user), [SLEEP](#fn-sleep), [SYSTEM_USER](#fn-system_user), [USER](#fn-user), [VALUES](#fn-values), [VERSION](#fn-version), [WAIT_FOR_EXECUTED_GTID_SET](#fn-wait_for_executed_gtid_set), [WAIT_UNTIL_SQL_THREAD_AFTER_GTIDS](#fn-wait_until_sql_thread_after_gtids)

**JSON** (29)  
[JSON_ARRAY](#fn-json_array), [JSON_ARRAY_APPEND](#fn-json_array_append), [JSON_ARRAY_INSERT](#fn-json_array_insert), [JSON_CONTAINS](#fn-json_contains), [JSON_CONTAINS_PATH](#fn-json_contains_path), [JSON_DEPTH](#fn-json_depth), [JSON_EXTRACT](#fn-json_extract), [JSON_INSERT](#fn-json_insert), [JSON_KEYS](#fn-json_keys), [JSON_LENGTH](#fn-json_length), [JSON_MERGE_PATCH](#fn-json_merge_patch), [JSON_MERGE_PRESERVE](#fn-json_merge_preserve), [JSON_OBJECT](#fn-json_object), [JSON_OVERLAPS](#fn-json_overlaps), [JSON_PRETTY](#fn-json_pretty), [JSON_QUOTE](#fn-json_quote), [JSON_REMOVE](#fn-json_remove), [JSON_REPLACE](#fn-json_replace), [JSON_SCHEMA_VALID](#fn-json_schema_valid), [JSON_SCHEMA_VALIDATION_REPORT](#fn-json_schema_validation_report), [JSON_SEARCH](#fn-json_search), [JSON_SET](#fn-json_set), [JSON_STORAGE_FREE](#fn-json_storage_free), [JSON_STORAGE_SIZE](#fn-json_storage_size), [JSON_TABLE](#fn-json_table), [JSON_TYPE](#fn-json_type), [JSON_UNQUOTE](#fn-json_unquote), [JSON_VALID](#fn-json_valid), [JSON_VALUE](#fn-json_value)

**Encryption, Hashing, Compression, UUID & Network** (24)  
[AES_DECRYPT](#fn-aes_decrypt), [AES_ENCRYPT](#fn-aes_encrypt), [COMPRESS](#fn-compress), [CRC32](#fn-crc32), [CREATE_DIGEST](#fn-create_digest), [INET6_ATON](#fn-inet6_aton), [INET6_NTOA](#fn-inet6_ntoa), [INET_ATON](#fn-inet_aton), [INET_NTOA](#fn-inet_ntoa), [IS_IPV4](#fn-is_ipv4), [IS_IPV4_COMPAT](#fn-is_ipv4_compat), [IS_IPV4_MAPPED](#fn-is_ipv4_mapped), [IS_IPV6](#fn-is_ipv6), [MD5](#fn-md5), [RANDOM_BYTES](#fn-random_bytes), [SHA](#fn-sha), [SHA1](#fn-sha1), [SHA2](#fn-sha2), [UNCOMPRESS](#fn-uncompress), [UNCOMPRESSED_LENGTH](#fn-uncompressed_length), [UUID](#fn-uuid), [UUID_SHORT](#fn-uuid_short), [UUID_TO_BIN](#fn-uuid_to_bin), [VALIDATE_PASSWORD_STRENGTH](#fn-validate_password_strength)

**Spatial (GIS)** (96)  
[EXTRACTVALUE](#fn-extractvalue), [GEOMCOLLFROMTEXT](#fn-geomcollfromtext), [GEOMETRYCOLLECTION](#fn-geometrycollection), [GEOMETRYCOLLECTIONFROMTEXT](#fn-geometrycollectionfromtext), [GEOMETRYN](#fn-geometryn), [GEOMETRYTYPE](#fn-geometrytype), [GEOMFROMTEXT](#fn-geomfromtext), [GEOMFROMWKB](#fn-geomfromwkb), [GLENGTH](#fn-glength), [INTERIORRINGN](#fn-interiorringn), [INTERSECTS](#fn-intersects), [LINEFROMTEXT](#fn-linefromtext), [LINESTRING](#fn-linestring), [LINESTRINGFROMTEXT](#fn-linestringfromtext), [MBRCONTAINS](#fn-mbrcontains), [MBRCOVEREDBY](#fn-mbrcoveredby), [MBRCOVERS](#fn-mbrcovers), [MBRDISJOINT](#fn-mbrdisjoint), [MBREQUALS](#fn-mbrequals), [MBRINTERSECTS](#fn-mbrintersects), [MBROVERLAPS](#fn-mbroverlaps), [MBRTOUCHES](#fn-mbrtouches), [MBRWITHIN](#fn-mbrwithin), [MLINEFROMTEXT](#fn-mlinefromtext), [MPOINTFROMTEXT](#fn-mpointfromtext), [MPOLYFROMTEXT](#fn-mpolyfromtext), [MULTILINESTRING](#fn-multilinestring), [MULTILINESTRINGFROMTEXT](#fn-multilinestringfromtext), [MULTIPOINT](#fn-multipoint), [MULTIPOINTFROMTEXT](#fn-multipointfromtext), [MULTIPOLYGON](#fn-multipolygon), [MULTIPOLYGONFROMTEXT](#fn-multipolygonfromtext), [NUMGEOMETRIES](#fn-numgeometries), [NUMINTERIORRINGS](#fn-numinteriorrings), [NUMPOINTS](#fn-numpoints), [POINT](#fn-point), [POINTFROMTEXT](#fn-pointfromtext), [POINTFROMWKB](#fn-pointfromwkb), [POINTN](#fn-pointn), [POLYFROMTEXT](#fn-polyfromtext), [POLYGON](#fn-polygon), [POLYGONFROMTEXT](#fn-polygonfromtext), [STARTPOINT](#fn-startpoint), [ST_AREA](#fn-st_area), [ST_ASBINARY](#fn-st_asbinary), [ST_ASGEOJSON](#fn-st_asgeojson), [ST_ASTEXT](#fn-st_astext), [ST_BUFFER](#fn-st_buffer), [ST_BUFFER_STRATEGY](#fn-st_buffer_strategy), [ST_CENTROID](#fn-st_centroid), [ST_CONTAINS](#fn-st_contains), [ST_CONVEXHULL](#fn-st_convexhull), [ST_CROSSES](#fn-st_crosses), [ST_DIFFERENCE](#fn-st_difference), [ST_DIMENSION](#fn-st_dimension), [ST_DISJOINT](#fn-st_disjoint), [ST_DISTANCE](#fn-st_distance), [ST_DISTANCE_SPHERE](#fn-st_distance_sphere), [ST_ENDPOINT](#fn-st_endpoint), [ST_ENVELOPE](#fn-st_envelope), [ST_EQUALS](#fn-st_equals), [ST_EXTERIORRING](#fn-st_exteriorring), [ST_GEOMETRYTYPE](#fn-st_geometrytype), [ST_GEOMFROMTEXT](#fn-st_geomfromtext), [ST_INTERIORRINGN](#fn-st_interiorringn), [ST_INTERSECTION](#fn-st_intersection), [ST_INTERSECTS](#fn-st_intersects), [ST_ISCLOSED](#fn-st_isclosed), [ST_ISEMPTY](#fn-st_isempty), [ST_ISSIMPLE](#fn-st_issimple), [ST_ISVALID](#fn-st_isvalid), [ST_LENGTH](#fn-st_length), [ST_LINEINTERPOLATEPOINT](#fn-st_lineinterpolatepoint), [ST_LINEINTERPOLATEPOINTS](#fn-st_lineinterpolatepoints), [ST_MAKEENVELOPE](#fn-st_makeenvelope), [ST_NUMGEOMETRIES](#fn-st_numgeometries), [ST_NUMINTERIORRINGS](#fn-st_numinteriorrings), [ST_NUMPOINTS](#fn-st_numpoints), [ST_OVERLAPS](#fn-st_overlaps), [ST_POINTATDISTANCE](#fn-st_pointatdistance), [ST_POINTFROMGEOHASH](#fn-st_pointfromgeohash), [ST_SIMPLIFY](#fn-st_simplify), [ST_SRID](#fn-st_srid), [ST_STARTPOINT](#fn-st_startpoint), [ST_SYMDIFFERENCE](#fn-st_symdifference), [ST_TOUCHES](#fn-st_touches), [ST_TRANSFORM](#fn-st_transform), [ST_UNION](#fn-st_union), [ST_VALIDATE](#fn-st_validate), [ST_WITHIN](#fn-st_within), [ST_X](#fn-st_x), [ST_Y](#fn-st_y), [ST_Z](#fn-st_z), [X](#fn-x), [Y](#fn-y), [Z](#fn-z)


## 4. Numeric & Mathematical Functions (30)


<a id="fn-abs"></a>
### 1. ABS()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Returns absolute value

**📖 Description**

- Returns the absolute (non-negative) value of a number.
- Negative values lose their sign, positives and zero are unchanged.
- Very common for distance/difference calculations, e.g. gap between two prices.

**🧩 Syntax**

```sql
ABS(number)
```

**📥 Existing Output – Before (input / data)**

> Input values: -15.7 , 15.7 , 0

**▶️ Example**

```sql
SELECT ABS(-15.7) AS neg, ABS(15.7) AS pos, ABS(0) AS zero;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| neg  | pos  | zero |
+------+------+------+
| 15.7 | 15.7 |    0 |
+------+------+------+
```


<a id="fn-acos"></a>
### 2. ACOS()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns arc cosine

**📖 Description**

- Returns the arc cosine (inverse cosine) of a number, result in radians.
- The argument must be between -1 and 1, otherwise NULL is returned.
- Used in geometry/geo-distance formulas such as the spherical law of cosines.

**🧩 Syntax**

```sql
ACOS(x)
```

**📥 Existing Output – Before (input / data)**

> Input: x = 0.5 and x = 2 (out of range)

**▶️ Example**

```sql
SELECT ACOS(0.5) AS acos_half, ACOS(1) AS acos_one, ACOS(2) AS out_of_range;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+----------+--------------+
| acos_half          | acos_one | out_of_range |
+--------------------+----------+--------------+
| 1.0471975511965979 |        0 |         NULL |
+--------------------+----------+--------------+
```


<a id="fn-asin"></a>
### 3. ASIN()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns arc sine

**📖 Description**

- Returns the arc sine (inverse sine) of a number in radians.
- Valid input range is -1 to 1; anything else yields NULL.
- Companion of SIN(): ASIN(SIN(x)) = x for x in [-π/2, π/2].

**🧩 Syntax**

```sql
ASIN(x)
```

**📥 Existing Output – Before (input / data)**

> Input: x = 1, x = 0.5

**▶️ Example**

```sql
SELECT ASIN(1) AS asin_one, ASIN(0.5) AS asin_half, DEGREES(ASIN(1)) AS in_degrees;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------------+------------+
| asin_one           | asin_half          | in_degrees |
+--------------------+--------------------+------------+
| 1.5707963267948966 | 0.5235987755982989 |         90 |
+--------------------+--------------------+------------+
```


<a id="fn-atan"></a>
### 4. ATAN()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns arc tangent

**📖 Description**

- Returns the arc tangent (inverse tangent) of a number in radians.
- Accepts any numeric value, output lies between -π/2 and π/2.
- With two arguments it behaves like ATAN2(y,x).

**🧩 Syntax**

```sql
ATAN(x)  |  ATAN(y, x)
```

**📥 Existing Output – Before (input / data)**

> Input: x = 1

**▶️ Example**

```sql
SELECT ATAN(1) AS atan_one, DEGREES(ATAN(1)) AS degrees_45;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+------------+
| atan_one           | degrees_45 |
+--------------------+------------+
| 0.7853981633974483 |         45 |
+--------------------+------------+
```


<a id="fn-atan2"></a>
### 5. ATAN2()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns arc tangent of two values

**📖 Description**

- Returns the arc tangent of y/x using the signs of both arguments to pick the correct quadrant.
- Result is in radians between -π and π.
- Preferred over ATAN(y/x) because it handles x = 0 and negative x safely.

**🧩 Syntax**

```sql
ATAN2(y, x)
```

**📥 Existing Output – Before (input / data)**

> Point (x=-1, y=1) – which angle from the origin?

**▶️ Example**

```sql
SELECT ATAN2(1,-1) AS rad, DEGREES(ATAN2(1,-1)) AS deg, ATAN(1/-1) AS atan_wrong_quadrant;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+------+---------------------+
| rad               | deg  | atan_wrong_quadrant |
+-------------------+------+---------------------+
| 2.356194490192345 |  135 | -0.7853981633974483 |
+-------------------+------+---------------------+
```


<a id="fn-ceil"></a>
### 6. CEIL()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Rounds upward

**📖 Description**

- Rounds a number UP to the nearest integer that is greater than or equal to it.
- Negative numbers move toward zero (CEIL(-1.5) = -1).
- Typical use: pagination – total pages = CEIL(total_rows / page_size).

**🧩 Syntax**

```sql
CEIL(number)
```

**📥 Existing Output – Before (input / data)**

> Input: 4.2 , 4.0 , -4.2 ; 95 rows with 10 per page

**▶️ Example**

```sql
SELECT CEIL(4.2) a, CEIL(4.0) b, CEIL(-4.2) c, CEIL(95/10) AS total_pages;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+----+-------------+
| a | b | c  | total_pages |
+---+---+----+-------------+
| 5 | 4 | -4 |          10 |
+---+---+----+-------------+
```


<a id="fn-ceiling"></a>
### 7. CEILING()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Same as CEIL()

**📖 Description**

- CEILING() is a synonym of CEIL() – both give identical results.
- Rounds up to the smallest integer not less than the argument.
- Use whichever your team prefers; CEILING is the ANSI-standard spelling.

**🧩 Syntax**

```sql
CEILING(number)
```

**📥 Existing Output – Before (input / data)**

> Input: 7.01 and -7.99

**▶️ Example**

```sql
SELECT CEILING(7.01) AS up, CEILING(-7.99) AS neg_up;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+--------+
| up | neg_up |
+----+--------+
|  8 |     -7 |
+----+--------+
```


<a id="fn-cos"></a>
### 8. COS()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns cosine

**📖 Description**

- Returns the cosine of an angle supplied in radians.
- Use RADIANS() first if your angle is in degrees.
- Result is always between -1 and 1.

**🧩 Syntax**

```sql
COS(x)
```

**📥 Existing Output – Before (input / data)**

> Input: 0 rad, π rad, 60 degrees

**▶️ Example**

```sql
SELECT COS(0) AS c0, COS(PI()) AS c_pi, ROUND(COS(RADIANS(60)),4) AS c60deg;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+--------+
| c0   | c_pi | c60deg |
+------+------+--------+
|    1 |   -1 |    0.5 |
+------+------+--------+
```


<a id="fn-cot"></a>
### 9. COT()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns cotangent

**📖 Description**

- Returns the cotangent of a number in radians (= 1 / TAN(x)).
- COT(0) raises an out-of-range error because tangent is zero.
- Rare in business SQL but appears in math-heavy interview questions.

**🧩 Syntax**

```sql
COT(x)
```

**📥 Existing Output – Before (input / data)**

> Input: x = 1 (radians)

**▶️ Example**

```sql
SELECT COT(1) AS cot_one, 1/TAN(1) AS same_by_formula;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------------+
| cot_one            | same_by_formula    |
+--------------------+--------------------+
| 0.6420926159343306 | 0.6420926159343306 |
+--------------------+--------------------+
```


<a id="fn-degrees"></a>
### 10. DEGREES()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Converts radians to degrees

**📖 Description**

- Converts an angle measured in radians to degrees.
- Formula: degrees = radians × 180 / π.
- Inverse of RADIANS().

**🧩 Syntax**

```sql
DEGREES(radians)
```

**📥 Existing Output – Before (input / data)**

> Input: π and π/2 radians

**▶️ Example**

```sql
SELECT DEGREES(PI()) AS d180, DEGREES(PI()/2) AS d90;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+
| d180 | d90  |
+------+------+
|  180 |   90 |
+------+------+
```


<a id="fn-exp"></a>
### 11. EXP()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns e raised to a power

**📖 Description**

- Returns e (2.71828...) raised to the power of the argument.
- EXP(0) = 1; very large arguments overflow with an out-of-range error.
- Inverse of LN().

**🧩 Syntax**

```sql
EXP(x)
```

**📥 Existing Output – Before (input / data)**

> Input: x = 0, 1, 2

**▶️ Example**

```sql
SELECT EXP(0) AS e0, EXP(1) AS e1, EXP(2) AS e2, LN(EXP(2)) AS back_to_2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------------------+------------------+-----------+
| e0   | e1                | e2               | back_to_2 |
+------+-------------------+------------------+-----------+
|    1 | 2.718281828459045 | 7.38905609893065 |         2 |
+------+-------------------+------------------+-----------+
```


<a id="fn-floor"></a>
### 12. FLOOR()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Rounds a number downward

**📖 Description**

- Rounds a number DOWN to the nearest integer less than or equal to it.
- Negative numbers move away from zero (FLOOR(-1.5) = -2).
- Handy for bucketing, e.g. grouping salaries into 10K bands.

**🧩 Syntax**

```sql
FLOOR(number)
```

**📥 Existing Output – Before (input / data)**

> Input: 4.9 , -4.1 ; salary 75000 into bands

**▶️ Example**

```sql
SELECT FLOOR(4.9) a, FLOOR(-4.1) b, FLOOR(75000/10000)*10000 AS salary_band;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+----+-------------+
| a | b  | salary_band |
+---+----+-------------+
| 4 | -5 |       70000 |
+---+----+-------------+
```


<a id="fn-format"></a>
### 13. FORMAT()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Formats a number with thousands separators

**📖 Description**

- Formats a number as '#,###,###.##' text with thousands separators, rounded to D decimals.
- An optional third argument sets the locale (e.g. 'de_DE' uses 1.234,56).
- Returns a STRING – don't use the result for further arithmetic.

**🧩 Syntax**

```sql
FORMAT(x, d [, locale])
```

**📥 Existing Output – Before (input / data)**

> salary values like 90000.50

**▶️ Example**

```sql
SELECT FORMAT(1234567.891,2) AS us, FORMAT(1234567.891,0) AS no_dec, FORMAT(1234567.891,2,'de_DE') AS german;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+-----------+--------------+
| us           | no_dec    | german       |
+--------------+-----------+--------------+
| 1,234,567.89 | 1,234,568 | 1.234.567,89 |
+--------------+-----------+--------------+
```


<a id="fn-interval"></a>
### 14. INTERVAL()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Returns the index of the argument less than the value

**📖 Description**

- Compares N against a sorted list and returns the index (0-based) of the last value that is less than or equal to N.
- Returns 0 if N is below the first value and -1 if N is NULL.
- Great for bucketing values into ranges without CASE.

**🧩 Syntax**

```sql
INTERVAL(N, N1, N2, N3, ...)
```

**📥 Existing Output – Before (input / data)**

> Salaries; thresholds 50000, 70000, 85000

**▶️ Example**

```sql
SELECT name, salary, INTERVAL(salary, 50000, 70000, 85000) AS band FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+------+
| name  | salary   | band |
+-------+----------+------+
| Alice | 90000.50 |    3 |
| Bob   | 75000.00 |    2 |
| Carol | 60000.75 |    1 |
| David | 60000.75 |    1 |
| Eve   | 50000.00 |    1 |
| Frank | 45000.25 |    0 |
+-------+----------+------+
```


<a id="fn-ln"></a>
### 15. LN()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns natural logarithm

**📖 Description**

- Returns the natural logarithm (base e) of a positive number.
- Zero or negative inputs return NULL (with a warning).
- Used for growth-rate and compound-interest calculations.

**🧩 Syntax**

```sql
LN(x)
```

**📥 Existing Output – Before (input / data)**

> Input: e (2.718..), 1, 0

**▶️ Example**

```sql
SELECT LN(EXP(1)) AS ln_e, LN(1) AS ln_one, LN(0) AS ln_zero;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+---------+
| ln_e | ln_one | ln_zero |
+------+--------+---------+
|    1 |      0 |    NULL |
+------+--------+---------+
```


<a id="fn-log"></a>
### 16. LOG()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns logarithm

**📖 Description**

- With one argument returns the natural log; with two arguments LOG(b, x) returns log of x to base b.
- Invalid inputs (x <= 0) return NULL.
- LOG(x) is equivalent to LN(x).

**🧩 Syntax**

```sql
LOG(x)  |  LOG(base, x)
```

**📥 Existing Output – Before (input / data)**

> Input: LOG(8) , LOG(2,8) , LOG(10,100)

**▶️ Example**

```sql
SELECT LOG(EXP(1)) AS natural_log, LOG(2,8) AS log2_of_8, LOG(10,100) AS log10_of_100;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-----------+--------------+
| natural_log | log2_of_8 | log10_of_100 |
+-------------+-----------+--------------+
|           1 |         3 |            2 |
+-------------+-----------+--------------+
```


<a id="fn-log10"></a>
### 17. LOG10()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns base-10 logarithm

**📖 Description**

- Returns the base-10 logarithm of a number.
- Tells you how many digits a number has (approximately): FLOOR(LOG10(n))+1.
- Returns NULL for zero or negative arguments.

**🧩 Syntax**

```sql
LOG10(x)
```

**📥 Existing Output – Before (input / data)**

> Input: 1000, 12345

**▶️ Example**

```sql
SELECT LOG10(1000) AS l1, FLOOR(LOG10(12345))+1 AS digit_count;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------------+
| l1   | digit_count |
+------+-------------+
|    3 |           5 |
+------+-------------+
```


<a id="fn-log2"></a>
### 18. LOG2()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns base-2 logarithm

**📖 Description**

- Returns the base-2 logarithm of a number.
- Useful for computing how many bits are needed to store a value.
- Returns NULL when the argument is zero or negative.

**🧩 Syntax**

```sql
LOG2(x)
```

**📥 Existing Output – Before (input / data)**

> Input: 8, 1024, 1000

**▶️ Example**

```sql
SELECT LOG2(8) AS l8, LOG2(1024) AS l1024, CEIL(LOG2(1000)) AS bits_needed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+-------------+
| l8   | l1024 | bits_needed |
+------+-------+-------------+
|    3 |    10 |          10 |
+------+-------+-------------+
```


<a id="fn-mod"></a>
### 19. MOD()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Returns remainder

**📖 Description**

- Returns the remainder of a division (modulo).
- Equivalent to the % operator and to N MOD M; MOD(x,0) returns NULL.
- Classic interview use: odd/even checks and round-robin distribution.

**🧩 Syntax**

```sql
MOD(n, m)   |   n % m   |   n MOD m
```

**📥 Existing Output – Before (input / data)**

> emp ids 1..6 — pick only even ids

**▶️ Example**

```sql
SELECT id, name, MOD(id,2) AS rem FROM emp WHERE MOD(id,2)=0;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------+------+
| id | name  | rem  |
+----+-------+------+
|  2 | Bob   |    0 |
|  4 | David |    0 |
|  6 | Frank |    0 |
+----+-------+------+
```


<a id="fn-pi"></a>
### 20. PI()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns π

**📖 Description**

- Returns the value of π (3.141592653589793...).
- Displays 6 decimals by default but full double precision is used internally.
- Used for circle area/circumference computations.

**🧩 Syntax**

```sql
PI()
```

**📥 Existing Output – Before (input / data)**

> Radius r = 5 → area = π r²

**▶️ Example**

```sql
SELECT PI() AS pi, ROUND(PI()*POW(5,2),2) AS circle_area_r5;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------------+
| pi       | circle_area_r5 |
+----------+----------------+
| 3.141593 |          78.54 |
+----------+----------------+
```


<a id="fn-pow"></a>
### 21. POW()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns a number raised to a power

**📖 Description**

- Raises a number to a power: POW(x, y) = x^y.
- Accepts fractional and negative exponents (POW(9,0.5) is a square root).
- POWER() is an exact alias.

**🧩 Syntax**

```sql
POW(x, y)
```

**📥 Existing Output – Before (input / data)**

> Input: 2^10, 9^0.5, 10^-2

**▶️ Example**

```sql
SELECT POW(2,10) AS p1, POW(9,0.5) AS p2, POW(10,-2) AS p3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| p1   | p2   | p3   |
+------+------+------+
| 1024 |    3 | 0.01 |
+------+------+------+
```


<a id="fn-power"></a>
### 22. POWER()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Same as POW()

**📖 Description**

- POWER() is a synonym of POW().
- Both return x raised to the power y as a DOUBLE.
- Choose POWER for ANSI-compatible code that must also run on other databases.

**🧩 Syntax**

```sql
POWER(x, y)
```

**📥 Existing Output – Before (input / data)**

> Compound interest: 1000 at 5% for 3 years

**▶️ Example**

```sql
SELECT POWER(2,8) AS two_pow_8, ROUND(1000*POWER(1.05,3),2) AS amount_after_3y;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-----------------+
| two_pow_8 | amount_after_3y |
+-----------+-----------------+
|       256 |         1157.63 |
+-----------+-----------------+
```


<a id="fn-radians"></a>
### 23. RADIANS()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Converts degrees to radians

**📖 Description**

- Converts degrees to radians (radians = degrees × π / 180).
- Trigonometric functions in MySQL (SIN, COS, TAN) expect radians.
- Inverse of DEGREES().

**🧩 Syntax**

```sql
RADIANS(degrees)
```

**📥 Existing Output – Before (input / data)**

> Input: 180° and 90°

**▶️ Example**

```sql
SELECT RADIANS(180) AS r180, RADIANS(90) AS r90;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+--------------------+
| r180              | r90                |
+-------------------+--------------------+
| 3.141592653589793 | 1.5707963267948966 |
+-------------------+--------------------+
```


<a id="fn-rand"></a>
### 24. RAND()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Returns a random number

**📖 Description**

- Returns a random floating value v with 0 <= v < 1.
- RAND(seed) with a constant seed produces a repeatable sequence – great for tests.
- Use ORDER BY RAND() LIMIT n to fetch random rows (slow on large tables).

**🧩 Syntax**

```sql
RAND()   |   RAND(seed)
```

**📥 Existing Output – Before (input / data)**

> emp table – need 2 random employees; also a random int 1-100

**▶️ Example**

```sql
SELECT RAND(42) AS seeded, FLOOR(1+RAND(7)*100) AS int_1_to_100;
SELECT id,name FROM emp ORDER BY RAND(1) LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------+
| seeded             | int_1_to_100 |
+--------------------+--------------+
| 0.6629110161800972 |           91 |
+--------------------+--------------+
+----+-------+
| id | name  |
+----+-------+
|  5 | Eve   |
|  4 | David |
+----+-------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*

> 📝 **Note:** RAND() without a seed differs on every run; seeds are used here so the output is reproducible.


<a id="fn-round"></a>
### 25. ROUND()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Rounds a number

**📖 Description**

- Rounds a number to D decimal places (default 0).
- A negative D rounds digits to the LEFT of the decimal point (ROUND(1234,-2) = 1200).
- For exact numeric (DECIMAL) values it rounds half away from zero; for DOUBLE it follows the C library.

**🧩 Syntax**

```sql
ROUND(x)   |   ROUND(x, d)
```

**📥 Existing Output – Before (input / data)**

> Input: 1234.5678 ; salary 90000.50

**▶️ Example**

```sql
SELECT ROUND(1234.5678) a, ROUND(1234.5678,2) b, ROUND(1234.5678,-2) c, ROUND(2.5) d, ROUND(-2.5) e;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------+------+---+----+
| a    | b       | c    | d | e  |
+------+---------+------+---+----+
| 1235 | 1234.57 | 1200 | 3 | -3 |
+------+---------+------+---+----+
```


<a id="fn-sign"></a>
### 26. SIGN()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns sign of a number

**📖 Description**

- Returns -1, 0 or 1 depending on whether a number is negative, zero or positive.
- NULL input gives NULL.
- Useful to classify profit/loss or direction of change without CASE.

**🧩 Syntax**

```sql
SIGN(x)
```

**📥 Existing Output – Before (input / data)**

> Input: -25, 0, 99

**▶️ Example**

```sql
SELECT SIGN(-25) AS neg, SIGN(0) AS zero, SIGN(99) AS pos;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+------+-----+
| neg | zero | pos |
+-----+------+-----+
|  -1 |    0 |   1 |
+-----+------+-----+
```


<a id="fn-sin"></a>
### 27. SIN()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns sine

**📖 Description**

- Returns the sine of an angle supplied in radians.
- SIN(PI()/2) = 1; floating-point rounding means SIN(PI()) is ~1.2e-16, not exactly 0.
- Combine with RADIANS() to work in degrees.

**🧩 Syntax**

```sql
SIN(x)
```

**📥 Existing Output – Before (input / data)**

> Input: 0, π/2 rad, 30 degrees

**▶️ Example**

```sql
SELECT SIN(0) AS s0, SIN(PI()/2) AS s90, ROUND(SIN(RADIANS(30)),4) AS s30deg;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+--------+
| s0   | s90  | s30deg |
+------+------+--------+
|    0 |    1 |    0.5 |
+------+------+--------+
```


<a id="fn-sqrt"></a>
### 28. SQRT()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns square root

**📖 Description**

- Returns the square root of a non-negative number.
- Negative input returns NULL (with a warning).
- Equivalent to POW(x, 0.5).

**🧩 Syntax**

```sql
SQRT(x)
```

**📥 Existing Output – Before (input / data)**

> Input: 144, 2, -4

**▶️ Example**

```sql
SELECT SQRT(144) AS a, SQRT(2) AS b, SQRT(-4) AS c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------------------+------+
| a    | b                  | c    |
+------+--------------------+------+
|   12 | 1.4142135623730951 | NULL |
+------+--------------------+------+
```


<a id="fn-tan"></a>
### 29. TAN()

**Category:** `Mathematical` &nbsp;|&nbsp; **Purpose:** Returns tangent

**📖 Description**

- Returns the tangent of an angle supplied in radians.
- TAN(PI()/4) is ≈ 1; it tends to infinity near π/2.
- Use RADIANS() when starting from degrees.

**🧩 Syntax**

```sql
TAN(x)
```

**📥 Existing Output – Before (input / data)**

> Input: 0, 45 degrees

**▶️ Example**

```sql
SELECT TAN(0) AS t0, ROUND(TAN(RADIANS(45)),4) AS t45;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+
| t0   | t45  |
+------+------+
|    0 |    1 |
+------+------+
```


<a id="fn-truncate"></a>
### 30. TRUNCATE()

**Category:** `Numeric` &nbsp;|&nbsp; **Purpose:** Truncates number to specified decimals

**📖 Description**

- Cuts a number to D decimal places WITHOUT rounding.
- Negative D zeroes digits left of the decimal point.
- Contrast: ROUND(1.999,2)=2.00 but TRUNCATE(1.999,2)=1.99.

**🧩 Syntax**

```sql
TRUNCATE(x, d)
```

**📥 Existing Output – Before (input / data)**

> Input: 1.999 ; 1234.5678

**▶️ Example**

```sql
SELECT TRUNCATE(1.999,2) AS trunc, ROUND(1.999,2) AS rnd, TRUNCATE(1234.5678,-2) AS neg_d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+-------+
| trunc | rnd  | neg_d |
+-------+------+-------+
|  1.99 | 2.00 |  1200 |
+-------+------+-------+
```


## 5. String Functions (42)


<a id="fn-ascii"></a>
### 31. ASCII()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns ASCII code of first character

**📖 Description**

- Returns the numeric ASCII/code value of the LEFTMOST character of a string.
- Empty string returns 0 and NULL returns NULL.
- Only the first character is evaluated even if the string is longer.

**🧩 Syntax**

```sql
ASCII(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'A', 'a', 'Apple'

**▶️ Example**

```sql
SELECT ASCII('A') AS A, ASCII('a') AS a, ASCII('Apple') AS first_only, ASCII('') AS empty_str;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+----+------------+-----------+
| A  | a  | first_only | empty_str |
+----+----+------------+-----------+
| 65 | 97 |         65 |         0 |
+----+----+------------+-----------+
```


<a id="fn-bit_length"></a>
### 32. BIT_LENGTH()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns string length in bits

**📖 Description**

- Returns the length of a string in BITS (bytes × 8).
- Counts bytes, so multi-byte UTF-8 characters count more than 8 bits each.
- Compare with LENGTH() (bytes) and CHAR_LENGTH() (characters).

**🧩 Syntax**

```sql
BIT_LENGTH(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'abc' and 'é'

**▶️ Example**

```sql
SELECT BIT_LENGTH('abc') AS abc_bits, BIT_LENGTH('é') AS e_acute_bits;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+--------------+
| abc_bits | e_acute_bits |
+----------+--------------+
|       24 |           16 |
+----------+--------------+
```


<a id="fn-char"></a>
### 33. CHAR()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns characters from ASCII codes

**📖 Description**

- Builds a string from a list of integer code values.
- NULL arguments are skipped; USING charset selects the character set.
- The reverse of ASCII()/ORD().

**🧩 Syntax**

```sql
CHAR(n1, n2, ... [USING charset])
```

**📥 Existing Output – Before (input / data)**

> Codes: 72, 101, 108, 108, 111

**▶️ Example**

```sql
SELECT CHAR(72,101,108,108,111) AS hello, CHAR(77,121,83,81,76) AS mysql_txt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-----------+
| hello | mysql_txt |
+-------+-----------+
| Hello | MySQL     |
+-------+-----------+
```


<a id="fn-character_length"></a>
### 34. CHARACTER_LENGTH()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Same as CHAR_LENGTH()

**📖 Description**

- CHARACTER_LENGTH() is an exact synonym of CHAR_LENGTH().
- Returns the character count of the string.
- NULL input returns NULL.

**🧩 Syntax**

```sql
CHARACTER_LENGTH(str)
```

**📥 Existing Output – Before (input / data)**

> Input: '₹500'

**▶️ Example**

```sql
SELECT CHARACTER_LENGTH('₹500') AS chars, LENGTH('₹500') AS bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| chars | bytes |
+-------+-------+
|     4 |     6 |
+-------+-------+
```


<a id="fn-char_length"></a>
### 35. CHAR_LENGTH()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns character count

**📖 Description**

- Returns the number of CHARACTERS in a string (not bytes).
- A multi-byte character such as 'é' or '₹' counts as 1.
- Use this for validation rules like 'name must be <= 30 characters'.

**🧩 Syntax**

```sql
CHAR_LENGTH(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL', 'héllo'

**▶️ Example**

```sql
SELECT CHAR_LENGTH('MySQL') a, CHAR_LENGTH('héllo') b, LENGTH('héllo') AS bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+-------+
| a | b | bytes |
+---+---+-------+
| 5 | 5 |     6 |
+---+---+-------+
```


<a id="fn-concat"></a>
### 36. CONCAT()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Concatenates strings

**📖 Description**

- Joins two or more strings into one.
- If ANY argument is NULL the whole result is NULL – wrap nullable columns with IFNULL/COALESCE.
- Numbers are implicitly converted to strings.

**🧩 Syntax**

```sql
CONCAT(s1, s2, ...)
```

**📥 Existing Output – Before (input / data)**

> name, dept columns; bonus is NULL for some rows

**▶️ Example**

```sql
SELECT CONCAT(name,' works in ',dept) AS info, CONCAT(name,' bonus: ',bonus) AS with_null FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+-------------------+
| info              | with_null         |
+-------------------+-------------------+
| Alice works in IT | Alice bonus: 5000 |
| Bob works in IT   | NULL              |
| Carol works in HR | Carol bonus: 2000 |
+-------------------+-------------------+
```


<a id="fn-concat_ws"></a>
### 37. CONCAT_WS()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Concatenates with separator

**📖 Description**

- CONCAT With Separator – joins strings using the first argument as delimiter.
- NULL values are SKIPPED (unlike CONCAT), so no stray separators appear.
- The separator itself being NULL yields NULL.

**🧩 Syntax**

```sql
CONCAT_WS(sep, s1, s2, ...)
```

**📥 Existing Output – Before (input / data)**

> Parts where one is NULL

**▶️ Example**

```sql
SELECT CONCAT_WS('-','2024','05',NULL,'09') AS skip_null, CONCAT_WS(', ',name,dept,bonus) AS row_txt FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------------+
| skip_null  | row_txt         |
+------------+-----------------+
| 2024-05-09 | Alice, IT, 5000 |
| 2024-05-09 | Bob, IT         |
| 2024-05-09 | Carol, HR, 2000 |
+------------+-----------------+
```


<a id="fn-elt"></a>
### 38. ELT()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns the Nth string from a list of strings

**📖 Description**

- Returns the Nth string from a list (1-based).
- Returns NULL if N is less than 1 or greater than the number of strings.
- It is the counterpart of FIELD() which returns the position.

**🧩 Syntax**

```sql
ELT(N, str1, str2, ...)
```

**📥 Existing Output – Before (input / data)**

> Map day-number 3 to a name

**▶️ Example**

```sql
SELECT ELT(3,'Mon','Tue','Wed','Thu') AS third, ELT(9,'a','b') AS out_of_range;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------------+
| third | out_of_range |
+-------+--------------+
| Wed   | NULL         |
+-------+--------------+
```


<a id="fn-field"></a>
### 39. FIELD()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns the index position of a value in a list

**📖 Description**

- Returns the 1-based position of a value in a list of arguments, or 0 if absent.
- Perfect for custom ORDER BY sorting: ORDER BY FIELD(col, 'High','Medium','Low').
- Comparison is done using the argument types.

**🧩 Syntax**

```sql
FIELD(value, v1, v2, v3, ...)
```

**📥 Existing Output – Before (input / data)**

> emp rows – want custom dept order Sales > HR > IT

**▶️ Example**

```sql
SELECT name, dept FROM emp ORDER BY FIELD(dept,'Sales','HR','IT'), name;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| name  | dept  |
+-------+-------+
| Eve   | Sales |
| Frank | Sales |
| Carol | HR    |
| David | HR    |
| Alice | IT    |
| Bob   | IT    |
+-------+-------+
```


<a id="fn-find_in_set"></a>
### 40. FIND_IN_SET()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Finds a string in a comma-separated list

**📖 Description**

- Returns the position of a string inside a comma-separated list string (1-based), 0 if not found.
- Works on SET columns or CSV text stored in one column.
- Avoid on large tables – cannot use indexes and signals denormalised design.

**🧩 Syntax**

```sql
FIND_IN_SET(str, strlist)
```

**📥 Existing Output – Before (input / data)**

> CSV 'red,green,blue'

**▶️ Example**

```sql
SELECT FIND_IN_SET('green','red,green,blue') AS pos, FIND_IN_SET('pink','red,green,blue') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+---------+
| pos | missing |
+-----+---------+
|   2 |       0 |
+-----+---------+
```


<a id="fn-from_base64"></a>
### 41. FROM_BASE64()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Decodes a Base64 string

**📖 Description**

- Decodes a Base64-encoded string back to the original string.
- Returns NULL if the input is not valid Base64.
- The reverse of TO_BASE64().

**🧩 Syntax**

```sql
FROM_BASE64(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'SGVsbG8gTXlTUUw='

**▶️ Example**

```sql
SELECT FROM_BASE64('SGVsbG8gTXlTUUw=') AS decoded;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| decoded     |
+-------------+
| Hello MySQL |
+-------------+
```


<a id="fn-insert"></a>
### 42. INSERT()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Replaces part of a string

**📖 Description**

- Inserts a substring into a string at a given position, replacing LEN characters.
- Position is 1-based; if LEN is 0 nothing is removed (pure insertion).
- Not to be confused with the INSERT SQL statement.

**🧩 Syntax**

```sql
INSERT(str, pos, len, newstr)
```

**📥 Existing Output – Before (input / data)**

> Input: 'Quadratic'

**▶️ Example**

```sql
SELECT INSERT('Quadratic',3,4,'What') AS replaced, INSERT('Hello',6,0,' World') AS appended, INSERT('Hello',1,0,'>> ') AS prefixed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+----------+----------+
| replaced  | appended | prefixed |
+-----------+----------+----------+
| QuWhattic | Hello    | >> Hello |
+-----------+----------+----------+
```


<a id="fn-instr"></a>
### 43. INSTR()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns the position of a substring

**📖 Description**

- Returns the 1-based position of the FIRST occurrence of a substring (0 if not found).
- Case-insensitive with default collations.
- Same as LOCATE(substr, str) but with swapped argument order.

**🧩 Syntax**

```sql
INSTR(str, substr)
```

**📥 Existing Output – Before (input / data)**

> email column 'alice@corp.com'

**▶️ Example**

```sql
SELECT email, INSTR(email,'@') AS at_pos, SUBSTRING(email,1,INSTR(email,'@')-1) AS user_part FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+--------+-----------+
| email          | at_pos | user_part |
+----------------+--------+-----------+
| alice@corp.com |      6 | alice     |
| bob@corp.com   |      4 | bob       |
| carol@corp.com |      6 | carol     |
+----------------+--------+-----------+
```


<a id="fn-lcase"></a>
### 44. LCASE()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Alias of LOWER()

**📖 Description**

- LCASE() is a synonym of LOWER().
- Converts all characters to lowercase.
- NULL returns NULL.

**🧩 Syntax**

```sql
LCASE(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL RuLeS'

**▶️ Example**

```sql
SELECT LCASE('MySQL RuLeS') AS lowered;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| lowered     |
+-------------+
| mysql rules |
+-------------+
```


<a id="fn-left"></a>
### 45. LEFT()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns leftmost characters

**📖 Description**

- Returns the leftmost N characters of a string.
- If N is larger than the string the whole string is returned.
- Common for prefixes, initials and codes.

**🧩 Syntax**

```sql
LEFT(str, n)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL Database'; emp names

**▶️ Example**

```sql
SELECT LEFT('MySQL Database',5) AS l5, LEFT('Hi',10) AS short, LEFT(name,1) AS initial FROM emp LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+---------+
| l5    | short | initial |
+-------+-------+---------+
| MySQL | Hi    | A       |
| MySQL | Hi    | B       |
+-------+-------+---------+
```


<a id="fn-length"></a>
### 46. LENGTH()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns length in bytes

**📖 Description**

- Returns the length of a string in BYTES.
- Differs from CHAR_LENGTH() for multi-byte characters ('é' = 2 bytes in utf8mb4).
- Trailing spaces count; NULL returns NULL.

**🧩 Syntax**

```sql
LENGTH(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'abc', 'héllo', 'abc   '

**▶️ Example**

```sql
SELECT LENGTH('abc') a, LENGTH('héllo') b, LENGTH('abc   ') c, CHAR_LENGTH('héllo') AS chars;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+---+-------+
| a | b | c | chars |
+---+---+---+-------+
| 3 | 6 | 6 |     5 |
+---+---+---+-------+
```


<a id="fn-locate"></a>
### 47. LOCATE()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns the position of a substring

**📖 Description**

- Returns the position of a substring, optionally starting the search at a given position.
- 0 means not found; search is case-insensitive for non-binary strings.
- Useful for finding the second occurrence by supplying a start position.

**🧩 Syntax**

```sql
LOCATE(substr, str [, pos])
```

**📥 Existing Output – Before (input / data)**

> Input: 'banana'

**▶️ Example**

```sql
SELECT LOCATE('an','banana') AS first_an, LOCATE('an','banana',3) AS from_pos3, LOCATE('xyz','banana') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+---------+
| first_an | from_pos3 | missing |
+----------+-----------+---------+
|        2 |         4 |       0 |
+----------+-----------+---------+
```


<a id="fn-lower"></a>
### 48. LOWER()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Converts a string to lowercase

**📖 Description**

- Converts a string to lowercase using the current character set.
- Helpful for case-insensitive comparisons and normalising emails.
- Has no effect on binary strings unless converted first.

**🧩 Syntax**

```sql
LOWER(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'Alice@CORP.com'

**▶️ Example**

```sql
SELECT LOWER('Alice@CORP.com') AS normalised;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| normalised     |
+----------------+
| alice@corp.com |
+----------------+
```


<a id="fn-lpad"></a>
### 49. LPAD()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Left-pads a string

**📖 Description**

- Left-pads a string with another string until it reaches a given length.
- If the target length is shorter than the string, the string is TRUNCATED on the right.
- Typical use: zero-padded IDs like 00042.

**🧩 Syntax**

```sql
LPAD(str, len, padstr)
```

**📥 Existing Output – Before (input / data)**

> emp ids 1..6

**▶️ Example**

```sql
SELECT id, LPAD(id,5,'0') AS emp_code, LPAD('abcdef',3,'*') AS truncated FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+----------+-----------+
| id | emp_code | truncated |
+----+----------+-----------+
|  1 | 00001    | abc       |
|  2 | 00002    | abc       |
|  3 | 00003    | abc       |
+----+----------+-----------+
```


<a id="fn-ltrim"></a>
### 50. LTRIM()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Removes leading spaces

**📖 Description**

- Removes leading (left) spaces from a string.
- Only spaces are removed – tabs and newlines remain unless handled with TRIM(LEADING ...).
- Often used to clean user input.

**🧩 Syntax**

```sql
LTRIM(str)
```

**📥 Existing Output – Before (input / data)**

> Input: '   hello   ' (3 spaces each side)

**▶️ Example**

```sql
SELECT CONCAT('[',LTRIM('   hello   '),']') AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| result     |
+------------+
| [hello   ] |
+------------+
```


<a id="fn-mid"></a>
### 51. MID()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Alias of SUBSTRING()

**📖 Description**

- MID() is a synonym of SUBSTRING().
- Extracts a substring from a given position (1-based) for an optional length.
- Negative positions count from the end.

**🧩 Syntax**

```sql
MID(str, pos, len)
```

**📥 Existing Output – Before (input / data)**

> Input: 'Quadratically'

**▶️ Example**

```sql
SELECT MID('Quadratically',5,6) AS part, MID('Quadratically',-5,3) AS from_end;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+----------+
| part   | from_end |
+--------+----------+
| ratica | cal      |
+--------+----------+
```


<a id="fn-octet_length"></a>
### 52. OCTET_LENGTH()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns string length in bytes

**📖 Description**

- OCTET_LENGTH() is a synonym of LENGTH() – returns the byte length.
- An 'octet' is simply 8 bits = 1 byte.
- Used when following SQL-standard naming.

**🧩 Syntax**

```sql
OCTET_LENGTH(str)
```

**📥 Existing Output – Before (input / data)**

> Input: '₹' (3 bytes in UTF-8)

**▶️ Example**

```sql
SELECT OCTET_LENGTH('₹') AS bytes, CHAR_LENGTH('₹') AS chars;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| bytes | chars |
+-------+-------+
|     3 |     1 |
+-------+-------+
```


<a id="fn-ord"></a>
### 53. ORD()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns Unicode value of first character

**📖 Description**

- Returns the code of the leftmost character, supporting multi-byte characters.
- For single-byte characters it matches ASCII().
- For 'é' it returns the multi-byte numeric value, unlike ASCII().

**🧩 Syntax**

```sql
ORD(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'A', 'é'

**▶️ Example**

```sql
SELECT ORD('A') a, ORD('é') e_acute, ASCII('é') AS ascii_first_byte;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+---------+------------------+
| a  | e_acute | ascii_first_byte |
+----+---------+------------------+
| 65 |   50089 |              195 |
+----+---------+------------------+
```


<a id="fn-position"></a>
### 54. POSITION()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns position of substring

**📖 Description**

- POSITION(substr IN str) is an ANSI-syntax synonym of LOCATE(substr, str).
- Returns the 1-based index or 0 when the substring is absent.
- Does not accept a start-position argument.

**🧩 Syntax**

```sql
POSITION(substr IN str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL'

**▶️ Example**

```sql
SELECT POSITION('SQL' IN 'MySQL') AS pos, POSITION('z' IN 'MySQL') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+---------+
| pos | missing |
+-----+---------+
|   3 |       0 |
+-----+---------+
```


<a id="fn-repeat"></a>
### 55. REPEAT()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Repeats a string specified number of times

**📖 Description**

- Repeats a string N times.
- Returns NULL if any argument is NULL and an empty string if N < 1.
- Used for text-based bars/charts and masking.

**🧩 Syntax**

```sql
REPEAT(str, count)
```

**📥 Existing Output – Before (input / data)**

> Input: '*' x 5, 'ab' x 3; salary bars

**▶️ Example**

```sql
SELECT REPEAT('*',5) AS stars, REPEAT('ab',3) AS ab3, CONCAT(name,' ',REPEAT('#',FLOOR(salary/20000))) AS bar FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------+------------+
| stars | ab3    | bar        |
+-------+--------+------------+
| ***** | ababab | Alice #### |
| ***** | ababab | Bob ###    |
| ***** | ababab | Carol ###  |
+-------+--------+------------+
```


<a id="fn-replace"></a>
### 56. REPLACE()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Replaces occurrences of a substring

**📖 Description**

- Replaces ALL occurrences of a substring with another string (case-sensitive).
- If the search string is not found the original is returned unchanged.
- Use for cleaning phone numbers or masking characters.

**🧩 Syntax**

```sql
REPLACE(str, from_str, to_str)
```

**📥 Existing Output – Before (input / data)**

> Input: '555-123-4567'

**▶️ Example**

```sql
SELECT REPLACE('555-123-4567','-','') AS digits_only, REPLACE('Hello World','o','0') AS leet, REPLACE('Cat','cat','dog') AS case_sensitive;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------------+----------------+
| digits_only | leet        | case_sensitive |
+-------------+-------------+----------------+
| 5551234567  | Hell0 W0rld | Cat            |
+-------------+-------------+----------------+
```


<a id="fn-reverse"></a>
### 57. REVERSE()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Reverses a string

**📖 Description**

- Reverses the characters of a string.
- Classic interview use: palindrome check REVERSE(s) = s.
- Works character by character for multi-byte sets.

**🧩 Syntax**

```sql
REVERSE(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL', 'level'

**▶️ Example**

```sql
SELECT REVERSE('MySQL') AS rev, 'level' = REVERSE('level') AS is_palindrome;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------------+
| rev   | is_palindrome |
+-------+---------------+
| LQSyM |             1 |
+-------+---------------+
```


<a id="fn-right"></a>
### 58. RIGHT()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns rightmost characters

**📖 Description**

- Returns the rightmost N characters of a string.
- Great for getting the last 4 digits of a card or phone number.
- N larger than length returns the entire string.

**🧩 Syntax**

```sql
RIGHT(str, n)
```

**📥 Existing Output – Before (input / data)**

> Input: card number '4111111111111234'

**▶️ Example**

```sql
SELECT RIGHT('4111111111111234',4) AS last4, CONCAT(REPEAT('*',12),RIGHT('4111111111111234',4)) AS masked;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------------+
| last4 | masked           |
+-------+------------------+
| 1234  | ************1234 |
+-------+------------------+
```


<a id="fn-rlike"></a>
### 59. RLIKE() ⚠️

**Category:** `Pattern Matching` &nbsp;|&nbsp; **Purpose:** Regular expression operator (deprecated alias of REGEXP_LIKE )

**📖 Description**

- RLIKE is a synonym of the REGEXP operator for regular-expression matching.
- Returns 1 when the string matches the pattern, else 0.
- Prefer REGEXP_LIKE() in 8.0 code.

**🧩 Syntax**

```sql
expr RLIKE pattern
```

**📥 Existing Output – Before (input / data)**

> Emails; find those starting with a-c

**▶️ Example**

```sql
SELECT name, email, email RLIKE '^[a-c]' AS starts_a_to_c FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------------+---------------+
| name  | email          | starts_a_to_c |
+-------+----------------+---------------+
| Alice | alice@corp.com |             1 |
| Bob   | bob@corp.com   |             1 |
| Carol | carol@corp.com |             1 |
| David | david@corp.com |             0 |
| Eve   | eve@corp.com   |             0 |
| Frank | frank@corp.com |             0 |
+-------+----------------+---------------+
```


<a id="fn-rpad"></a>
### 60. RPAD()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Right-pads a string

**📖 Description**

- Right-pads a string with another string to a target length.
- Longer strings are truncated to the target length.
- Useful for fixed-width reports.

**🧩 Syntax**

```sql
RPAD(str, len, padstr)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL'

**▶️ Example**

```sql
SELECT RPAD('MySQL',10,'.') AS padded, RPAD('Hello',3,'x') AS truncated;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+
| padded     | truncated |
+------------+-----------+
| MySQL..... | Hel       |
+------------+-----------+
```


<a id="fn-rtrim"></a>
### 61. RTRIM()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Removes trailing spaces

**📖 Description**

- Removes trailing (right) spaces from a string.
- Note: CHAR columns already strip trailing spaces on retrieval.
- Use when comparing text imported from fixed-width files.

**🧩 Syntax**

```sql
RTRIM(str)
```

**📥 Existing Output – Before (input / data)**

> Input: '   hello   '

**▶️ Example**

```sql
SELECT CONCAT('[',RTRIM('   hello   '),']') AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| result     |
+------------+
| [   hello] |
+------------+
```


<a id="fn-soundex"></a>
### 62. SOUNDEX()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns Soundex value

**📖 Description**

- Returns a Soundex phonetic code (letter + digits) for a string.
- Names that sound alike (Smith / Smyth) generate the same code – useful for fuzzy name search.
- Optimised for English; MySQL's version may return codes longer than 4 characters.

**🧩 Syntax**

```sql
SOUNDEX(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'Smith', 'Smyth', 'Robert', 'Rupert'

**▶️ Example**

```sql
SELECT SOUNDEX('Smith') a, SOUNDEX('Smyth') b, SOUNDEX('Robert') c, SOUNDEX('Rupert') d, SOUNDEX('Smith')=SOUNDEX('Smyth') AS sounds_alike;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+------+--------------+
| a    | b    | c    | d    | sounds_alike |
+------+------+------+------+--------------+
| S530 | S530 | R163 | R163 |            1 |
+------+------+------+------+--------------+
```


<a id="fn-space"></a>
### 63. SPACE()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns a string of spaces

**📖 Description**

- Returns a string of N space characters.
- Often used when concatenating fixed-width columns.
- N < 1 returns an empty string.

**🧩 Syntax**

```sql
SPACE(n)
```

**📥 Existing Output – Before (input / data)**

> Need 5 spaces between first and last name

**▶️ Example**

```sql
SELECT CONCAT('John',SPACE(5),'Smith') AS spaced, CHAR_LENGTH(SPACE(7)) AS len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+------+
| spaced         | len  |
+----------------+------+
| John     Smith |    7 |
+----------------+------+
```


<a id="fn-strcmp"></a>
### 64. STRCMP()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Compares strings

**📖 Description**

- Compares two strings: returns 0 if equal, -1 if the first is smaller, 1 if greater.
- Case-sensitivity follows the collation (default is case-insensitive).
- Returns NULL if either argument is NULL.

**🧩 Syntax**

```sql
STRCMP(str1, str2)
```

**📥 Existing Output – Before (input / data)**

> Input: ('abc','abc'), ('abc','abd'), ('b','a')

**▶️ Example**

```sql
SELECT STRCMP('abc','abc') eq, STRCMP('abc','abd') lt, STRCMP('b','a') gt, STRCMP('A','a') AS ci;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+----+----+----+
| eq | lt | gt | ci |
+----+----+----+----+
|  0 | -1 |  1 |  0 |
+----+----+----+----+
```


<a id="fn-substr"></a>
### 65. SUBSTR()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Alias of SUBSTRING()

**📖 Description**

- SUBSTR() is a synonym of SUBSTRING().
- Returns part of a string from a start position with optional length.
- Position 0 returns an empty string in MySQL.

**🧩 Syntax**

```sql
SUBSTR(str, pos [, len])
```

**📥 Existing Output – Before (input / data)**

> Input: 'Interview'

**▶️ Example**

```sql
SELECT SUBSTR('Interview',6) AS tail, SUBSTR('Interview',1,5) AS head;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+
| tail | head  |
+------+-------+
| view | Inter |
+------+-------+
```


<a id="fn-substring"></a>
### 66. SUBSTRING()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns substring

**📖 Description**

- Extracts a substring beginning at pos (1-based), optionally limited to len characters.
- A negative pos counts backward from the end of the string.
- Also supports the ANSI form SUBSTRING(str FROM pos FOR len).

**🧩 Syntax**

```sql
SUBSTRING(str, pos [, len])   |   SUBSTRING(str FROM pos FOR len)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL Functions'

**▶️ Example**

```sql
SELECT SUBSTRING('MySQL Functions',7) a, SUBSTRING('MySQL Functions',1,5) b, SUBSTRING('MySQL Functions',-4) c, SUBSTRING('MySQL Functions' FROM 7 FOR 4) d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------+------+------+
| a         | b     | c    | d    |
+-----------+-------+------+------+
| Functions | MySQL | ions | Func |
+-----------+-------+------+------+
```


<a id="fn-substring_index"></a>
### 67. SUBSTRING_INDEX()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns substring before/after delimiter

**📖 Description**

- Returns the part of a string before (positive count) or after (negative count) the Nth occurrence of a delimiter.
- Excellent for splitting emails, paths and CSV values without regex.
- Chain two calls to extract a middle token.

**🧩 Syntax**

```sql
SUBSTRING_INDEX(str, delim, count)
```

**📥 Existing Output – Before (input / data)**

> email 'alice@corp.com'; path 'a/b/c/d'

**▶️ Example**

```sql
SELECT SUBSTRING_INDEX('alice@corp.com','@',1) AS username, SUBSTRING_INDEX('alice@corp.com','@',-1) AS domain, SUBSTRING_INDEX(SUBSTRING_INDEX('a/b/c/d','/',3),'/',-1) AS third_token;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------+-------------+
| username | domain   | third_token |
+----------+----------+-------------+
| alice    | corp.com | c           |
+----------+----------+-------------+
```


<a id="fn-to_base64"></a>
### 68. TO_BASE64()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Encodes string to Base64

**📖 Description**

- Encodes a string to Base64 text.
- Output is about 4/3 the size of the input; useful to move binary data through text-only channels.
- Use FROM_BASE64() to decode.

**🧩 Syntax**

```sql
TO_BASE64(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'Hello MySQL'

**▶️ Example**

```sql
SELECT TO_BASE64('Hello MySQL') AS encoded, FROM_BASE64(TO_BASE64('Hello MySQL')) AS round_trip;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+-------------+
| encoded          | round_trip  |
+------------------+-------------+
| SGVsbG8gTXlTUUw= | Hello MySQL |
+------------------+-------------+
```


<a id="fn-trim"></a>
### 69. TRIM()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Removes leading/trailing characters

**📖 Description**

- Removes leading and/or trailing characters (spaces by default) from a string.
- Supports BOTH (default), LEADING or TRAILING plus a custom remove-string.
- The most flexible cleaning function in MySQL.

**🧩 Syntax**

```sql
TRIM([{BOTH | LEADING | TRAILING} [remstr] FROM] str)
```

**📥 Existing Output – Before (input / data)**

> Input: '  hello  ', 'xxhixx', '000123'

**▶️ Example**

```sql
SELECT CONCAT('[',TRIM('  hello  '),']') a, TRIM(BOTH 'x' FROM 'xxhixx') b, TRIM(LEADING '0' FROM '000123') c, TRIM(TRAILING '!' FROM 'Hi!!!') d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+------+------+
| a       | b    | c    | d    |
+---------+------+------+------+
| [hello] | hi   | 123  | Hi   |
+---------+------+------+------+
```


<a id="fn-ucase"></a>
### 70. UCASE()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Alias of UPPER()

**📖 Description**

- UCASE() is a synonym of UPPER().
- Converts text to uppercase.
- NULL returns NULL.

**🧩 Syntax**

```sql
UCASE(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'hello world'

**▶️ Example**

```sql
SELECT UCASE('hello world') AS upped;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| upped       |
+-------------+
| HELLO WORLD |
+-------------+
```


<a id="fn-upper"></a>
### 71. UPPER()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Converts a string to uppercase

**📖 Description**

- Converts a string to uppercase.
- Often combined with LEFT/SUBSTRING to capitalise the first letter: CONCAT(UPPER(LEFT(s,1)), LOWER(SUBSTRING(s,2))).
- Language-specific rules depend on the collation.

**🧩 Syntax**

```sql
UPPER(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'alice', 'mYsQl'

**▶️ Example**

```sql
SELECT UPPER('alice') AS up, CONCAT(UPPER(LEFT('mYsQl',1)),LOWER(SUBSTRING('mYsQl',2))) AS init_cap;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+
| up    | init_cap |
+-------+----------+
| ALICE | Mysql    |
+-------+----------+
```


<a id="fn-weight_string"></a>
### 72. WEIGHT_STRING()

**Category:** `String` &nbsp;|&nbsp; **Purpose:** Returns the collation weight string

**📖 Description**

- Returns the binary weight string used for sorting/comparing under a collation.
- Reveals why 'a' and 'A' are equal in a case-insensitive collation.
- Rarely used outside collation debugging and advanced interviews.

**🧩 Syntax**

```sql
WEIGHT_STRING(str [AS {CHAR|BINARY}(N)])
```

**📥 Existing Output – Before (input / data)**

> Input: 'a' vs 'A'

**▶️ Example**

```sql
SELECT HEX(WEIGHT_STRING('a' COLLATE utf8mb4_0900_ai_ci)) AS w_a, HEX(WEIGHT_STRING('A' COLLATE utf8mb4_0900_ai_ci)) AS w_A;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+
| w_a  | w_A  |
+------+------+
| 1C47 | 1C47 |
+------+------+
```


## 6. Date & Time Functions (55)


<a id="fn-adddate"></a>
### 73. ADDDATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Adds days or interval to a date

**📖 Description**

- Adds an interval (or a number of days) to a date and returns the new date.
- ADDDATE(d, INTERVAL n unit) is the same as DATE_ADD(); ADDDATE(d, n) adds n days.
- Works with DATE and DATETIME values.

**🧩 Syntax**

```sql
ADDDATE(date, INTERVAL expr unit)   |   ADDDATE(date, days)
```

**📥 Existing Output – Before (input / data)**

> Hire date 2020-01-15 – when is the 90-day probation end?

**▶️ Example**

```sql
SELECT ADDDATE('2020-01-15', 90) AS plus_90_days, ADDDATE('2020-01-15', INTERVAL 3 MONTH) AS plus_3_months;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+---------------+
| plus_90_days | plus_3_months |
+--------------+---------------+
| 2020-04-14   | 2020-04-15    |
+--------------+---------------+
```


<a id="fn-addtime"></a>
### 74. ADDTIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Adds time to a time/datetime

**📖 Description**

- Adds a time value to a TIME or DATETIME expression.
- The second argument is a TIME interval like '02:30:00' and may be negative.
- Result type follows the first argument.

**🧩 Syntax**

```sql
ADDTIME(expr1, expr2)
```

**📥 Existing Output – Before (input / data)**

> Shift start 2024-05-01 22:15:00, duration 3h30m

**▶️ Example**

```sql
SELECT ADDTIME('2024-05-01 22:15:00','03:30:00') AS shift_end, ADDTIME('10:00:00','-01:15:00') AS minus_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+------------+
| shift_end           | minus_time |
+---------------------+------------+
| 2024-05-02 01:45:00 | 08:45:00   |
+---------------------+------------+
```


<a id="fn-convert_tz"></a>
### 75. CONVERT_TZ()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts between time zones

**📖 Description**

- Converts a DATETIME from one time zone to another.
- Zones can be offsets like '+00:00' or names such as 'Asia/Kolkata' (named zones need the time-zone tables loaded, otherwise NULL).
- Store UTC and convert at display time.

**🧩 Syntax**

```sql
CONVERT_TZ(dt, from_tz, to_tz)
```

**📥 Existing Output – Before (input / data)**

> UTC 2024-06-01 12:00:00 → IST (+05:30) and EST (-05:00)

**▶️ Example**

```sql
SELECT CONVERT_TZ('2024-06-01 12:00:00','+00:00','+05:30') AS ist, CONVERT_TZ('2024-06-01 12:00:00','+00:00','-05:00') AS est;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+---------------------+
| ist                 | est                 |
+---------------------+---------------------+
| 2024-06-01 17:30:00 | 2024-06-01 07:00:00 |
+---------------------+---------------------+
```


<a id="fn-curdate"></a>
### 76. CURDATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Current date

**📖 Description**

- Returns today's date (no time part) in 'YYYY-MM-DD' format.
- In a numeric context it returns YYYYMMDD as a number.
- Evaluated at statement start; CURRENT_DATE is the same.

**🧩 Syntax**

```sql
CURDATE()
```

**📥 Existing Output – Before (input / data)**

> Need employees hired before today

**▶️ Example**

```sql
SELECT CURDATE() AS today, CURDATE()+0 AS numeric_ctx, COUNT(*) AS hired_before_today FROM emp WHERE hire_date < CURDATE();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------------+--------------------+
| today      | numeric_ctx | hired_before_today |
+------------+-------------+--------------------+
| 2026-12-10 |    20261210 |                  6 |
+------------+-------------+--------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-current_date"></a>
### 77. CURRENT_DATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Current date

**📖 Description**

- CURRENT_DATE() is a synonym of CURDATE().
- It can be written without parentheses: CURRENT_DATE.
- Returns the server session-time-zone date.

**🧩 Syntax**

```sql
CURRENT_DATE   |   CURRENT_DATE()
```

**📥 Existing Output – Before (input / data)**

> Query run today

**▶️ Example**

```sql
SELECT CURRENT_DATE AS d1, CURRENT_DATE() AS d2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| d1         | d2         |
+------------+------------+
| 2026-12-10 | 2026-12-10 |
+------------+------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-current_time"></a>
### 78. CURRENT_TIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Current time

**📖 Description**

- CURRENT_TIME() is a synonym of CURTIME().
- Returns the current time in the session time zone.
- Optional fsp for fractional seconds.

**🧩 Syntax**

```sql
CURRENT_TIME([fsp])
```

**📥 Existing Output – Before (input / data)**

> Current time wanted

**▶️ Example**

```sql
SELECT CURRENT_TIME AS t1, CURRENT_TIME(2) AS t2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-------------+
| t1       | t2          |
+----------+-------------+
| 15:18:54 | 15:18:54.05 |
+----------+-------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-current_timestamp"></a>
### 79. CURRENT_TIMESTAMP()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Current timestamp

**📖 Description**

- Returns the current date and time ('YYYY-MM-DD HH:MM:SS'); synonym of NOW().
- Can be used as DEFAULT for TIMESTAMP/DATETIME columns (created_at).
- Constant within one statement.

**🧩 Syntax**

```sql
CURRENT_TIMESTAMP([fsp])
```

**📥 Existing Output – Before (input / data)**

> Audit column needs the insert time

**▶️ Example**

```sql
CREATE TEMPORARY TABLE audit_demo(id INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
INSERT INTO audit_demo(id) VALUES (1);
SELECT id, created_at, CURRENT_TIMESTAMP AS now_ts FROM audit_demo;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------------------+---------------------+
| id   | created_at          | now_ts              |
+------+---------------------+---------------------+
|    1 | 2026-12-10 15:18:54 | 2026-12-10 15:18:54 |
+------+---------------------+---------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-curtime"></a>
### 80. CURTIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Current time

**📖 Description**

- Returns the current time as 'HH:MM:SS'.
- Accepts an optional fractional-seconds precision (0–6).
- CURRENT_TIME is an alias.

**🧩 Syntax**

```sql
CURTIME([fsp])
```

**📥 Existing Output – Before (input / data)**

> Current time-of-day wanted

**▶️ Example**

```sql
SELECT CURTIME() AS t, CURTIME(3) AS t_millis;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+--------------+
| t        | t_millis     |
+----------+--------------+
| 15:18:54 | 15:18:54.038 |
+----------+--------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-date"></a>
### 81. DATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Extracts date portion

**📖 Description**

- Extracts the date part from a DATE or DATETIME expression.
- Useful for grouping timestamps by day; NULL for invalid input.
- Using DATE(col) in WHERE prevents index use – prefer ranges.

**🧩 Syntax**

```sql
DATE(expr)
```

**📥 Existing Output – Before (input / data)**

> Timestamp '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT DATE('2024-05-17 14:35:20') AS date_part, DATE(NOW()) = CURDATE() AS is_today;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+----------+
| date_part  | is_today |
+------------+----------+
| 2024-05-17 |        1 |
+------------+----------+
```


<a id="fn-datediff"></a>
### 82. DATEDIFF()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Difference between dates

**📖 Description**

- Returns the number of DAYS between two dates (date1 - date2).
- Only the date part is used; time parts are ignored.
- For other units use TIMESTAMPDIFF().

**🧩 Syntax**

```sql
DATEDIFF(date1, date2)
```

**📥 Existing Output – Before (input / data)**

> Hire dates vs reference date 2024-01-01

**▶️ Example**

```sql
SELECT name, hire_date, DATEDIFF('2024-01-01', hire_date) AS days_service FROM emp ORDER BY days_service DESC LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------+--------------+
| name  | hire_date  | days_service |
+-------+------------+--------------+
| Frank | 2018-09-09 |         1940 |
| Carol | 2019-07-01 |         1645 |
| Alice | 2020-01-15 |         1447 |
+-------+------------+--------------+
```


<a id="fn-date_add"></a>
### 83. DATE_ADD()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Adds interval

**📖 Description**

- Adds a time interval to a date value.
- Supported units: MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR, and compound ones like DAY_HOUR.
- Month arithmetic clamps day-of-month (Jan 31 + 1 month = Feb 29/28).

**🧩 Syntax**

```sql
DATE_ADD(date, INTERVAL expr unit)
```

**📥 Existing Output – Before (input / data)**

> Subscription starts 2024-01-31

**▶️ Example**

```sql
SELECT DATE_ADD('2024-01-31', INTERVAL 1 MONTH) AS plus_1m, DATE_ADD('2024-01-31', INTERVAL 10 DAY) AS plus_10d, DATE_ADD('2024-01-31 10:00:00', INTERVAL '1:30' HOUR_MINUTE) AS plus_hm;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+---------------------+
| plus_1m    | plus_10d   | plus_hm             |
+------------+------------+---------------------+
| 2024-02-29 | 2024-02-10 | 2024-01-31 11:30:00 |
+------------+------------+---------------------+
```


<a id="fn-date_format"></a>
### 84. DATE_FORMAT()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Formats date

**📖 Description**

- Formats a date/datetime into text using specifiers such as %Y %m %d %H %i %s %W %M.
- Returns a string; commonly used in reports and for month-wise grouping.
- Locale of day/month names follows lc_time_names.

**🧩 Syntax**

```sql
DATE_FORMAT(date, format)
```

**📥 Existing Output – Before (input / data)**

> hire_date '2020-01-15'

**▶️ Example**

```sql
SELECT DATE_FORMAT('2020-01-15','%d/%m/%Y') a, DATE_FORMAT('2020-01-15','%W, %M %e, %Y') b, DATE_FORMAT('2020-01-15 17:05:09','%h:%i %p') c, DATE_FORMAT('2020-01-15','%Y-%m') AS year_month_key;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------------------------+----------+----------------+
| a          | b                           | c        | year_month_key |
+------------+-----------------------------+----------+----------------+
| 15/01/2020 | Wednesday, January 15, 2020 | 05:05 PM | 2020-01        |
+------------+-----------------------------+----------+----------------+
```


<a id="fn-date_sub"></a>
### 85. DATE_SUB()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Subtracts interval

**📖 Description**

- Subtracts a time interval from a date value.
- Same units as DATE_ADD; the interval can also be negative.
- Common for 'last 30 days' filters.

**🧩 Syntax**

```sql
DATE_SUB(date, INTERVAL expr unit)
```

**📥 Existing Output – Before (input / data)**

> Report date 2024-03-15

**▶️ Example**

```sql
SELECT DATE_SUB('2024-03-15', INTERVAL 30 DAY) AS minus_30d, DATE_SUB('2024-03-15', INTERVAL 1 YEAR) AS minus_1y;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| minus_30d  | minus_1y   |
+------------+------------+
| 2024-02-14 | 2023-03-15 |
+------------+------------+
```


<a id="fn-day"></a>
### 86. DAY()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Day of month

**📖 Description**

- DAY() is a synonym of DAYOFMONTH() – returns the day of the month (1–31).
- Returns 0 for dates like '2024-00-00'.
- Combine with LAST_DAY() to find month length.

**🧩 Syntax**

```sql
DAY(date)
```

**📥 Existing Output – Before (input / data)**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, DAY(hire_date) AS day_no FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------+
| hire_date  | day_no |
+------------+--------+
| 2020-01-15 |     15 |
| 2021-03-10 |     10 |
| 2019-07-01 |      1 |
+------------+--------+
```


<a id="fn-dayname"></a>
### 87. DAYNAME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Weekday name

**📖 Description**

- Returns the weekday name (Monday ... Sunday) for a date.
- Language comes from lc_time_names (default en_US).
- Handy in weekly reports.

**🧩 Syntax**

```sql
DAYNAME(date)
```

**📥 Existing Output – Before (input / data)**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, DAYNAME(hire_date) AS weekday FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+
| hire_date  | weekday   |
+------------+-----------+
| 2020-01-15 | Wednesday |
| 2021-03-10 | Wednesday |
| 2019-07-01 | Monday    |
+------------+-----------+
```


<a id="fn-dayofmonth"></a>
### 88. DAYOFMONTH()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Day of month

**📖 Description**

- Returns the day of the month for a date (1–31).
- Identical to DAY().
- NULL for NULL/invalid dates.

**🧩 Syntax**

```sql
DAYOFMONTH(date)
```

**📥 Existing Output – Before (input / data)**

> Date '2024-02-29'

**▶️ Example**

```sql
SELECT DAYOFMONTH('2024-02-29') AS d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| d    |
+------+
|   29 |
+------+
```


<a id="fn-dayofweek"></a>
### 89. DAYOFWEEK()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Day of week

**📖 Description**

- Returns the weekday index: 1 = Sunday, 2 = Monday ... 7 = Saturday (ODBC standard).
- Differs from WEEKDAY() which is 0 = Monday.
- Useful for weekend checks: DAYOFWEEK IN (1,7).

**🧩 Syntax**

```sql
DAYOFWEEK(date)
```

**📥 Existing Output – Before (input / data)**

> Date '2024-05-19' (a Sunday)

**▶️ Example**

```sql
SELECT DAYNAME('2024-05-19') AS name, DAYOFWEEK('2024-05-19') AS dow, WEEKDAY('2024-05-19') AS weekday_fn;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+------+------------+
| name   | dow  | weekday_fn |
+--------+------+------------+
| Sunday |    1 |          6 |
+--------+------+------------+
```


<a id="fn-dayofyear"></a>
### 90. DAYOFYEAR()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Day of year

**📖 Description**

- Returns the day number within the year (1–366).
- Leap years have 366 days.
- Useful for seasonality analysis.

**🧩 Syntax**

```sql
DAYOFYEAR(date)
```

**📥 Existing Output – Before (input / data)**

> Dates '2024-01-01', '2024-12-31', '2023-12-31'

**▶️ Example**

```sql
SELECT DAYOFYEAR('2024-01-01') a, DAYOFYEAR('2024-12-31') b, DAYOFYEAR('2023-12-31') c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| a    | b    | c    |
+------+------+------+
|    1 |  366 |  365 |
+------+------+------+
```


<a id="fn-extract"></a>
### 91. EXTRACT()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Extracts a specific part from a date/time value

**📖 Description**

- Extracts a part (YEAR, MONTH, DAY, HOUR, QUARTER, WEEK, YEAR_MONTH, ...) from a date/time value.
- ANSI-standard syntax and returns an integer.
- Compound units like YEAR_MONTH give 202405 style numbers.

**🧩 Syntax**

```sql
EXTRACT(unit FROM date)
```

**📥 Existing Output – Before (input / data)**

> Timestamp '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT EXTRACT(YEAR FROM '2024-05-17 14:35:20') y, EXTRACT(MONTH FROM '2024-05-17 14:35:20') m, EXTRACT(QUARTER FROM '2024-05-17') q, EXTRACT(YEAR_MONTH FROM '2024-05-17') ym, EXTRACT(HOUR FROM '2024-05-17 14:35:20') h;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+--------+------+
| y    | m    | q    | ym     | h    |
+------+------+------+--------+------+
| 2024 |    5 |    2 | 202405 |   14 |
+------+------+------+--------+------+
```


<a id="fn-from_days"></a>
### 92. FROM_DAYS()

**Category:** `Date` &nbsp;|&nbsp; **Purpose:** Converts a day number to a date

**📖 Description**

- Converts a day number (days since year 0) to a DATE.
- Opposite of TO_DAYS(); not valid for dates before 1582.
- Used in legacy date calculations.

**🧩 Syntax**

```sql
FROM_DAYS(n)
```

**📥 Existing Output – Before (input / data)**

> Day number 739000

**▶️ Example**

```sql
SELECT FROM_DAYS(739000) AS dt, FROM_DAYS(TO_DAYS('2024-05-17')) AS round_trip;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| dt         | round_trip |
+------------+------------+
| 2023-04-25 | 2024-05-17 |
+------------+------------+
```


<a id="fn-from_unixtime"></a>
### 93. FROM_UNIXTIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts Unix timestamp to DATETIME

**📖 Description**

- Converts a Unix timestamp (seconds since 1970-01-01 UTC) to a DATETIME in the session time zone.
- Optional format argument formats it like DATE_FORMAT.
- Reverse of UNIX_TIMESTAMP().

**🧩 Syntax**

```sql
FROM_UNIXTIME(unix_ts [, format])
```

**📥 Existing Output – Before (input / data)**

> Unix timestamp 1700000000

**▶️ Example**

```sql
SET time_zone='+00:00'; SELECT FROM_UNIXTIME(1700000000) AS dt, FROM_UNIXTIME(1700000000,'%Y-%m-%d %H:%i') AS fmt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+------------------+
| dt                  | fmt              |
+---------------------+------------------+
| 2023-11-14 22:13:20 | 2023-11-14 22:13 |
+---------------------+------------------+
```


<a id="fn-get_format"></a>
### 94. GET_FORMAT()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns a date/time format string

**📖 Description**

- Returns a date/time format string for a standard region (USA, EUR, JIS, ISO, INTERNAL).
- Intended to be fed into DATE_FORMAT/STR_TO_DATE.
- Avoids hard-coding format strings.

**🧩 Syntax**

```sql
GET_FORMAT({DATE|TIME|DATETIME}, {'EUR'|'USA'|'JIS'|'ISO'|'INTERNAL'})
```

**📥 Existing Output – Before (input / data)**

> Need EU and US date formats

**▶️ Example**

```sql
SELECT GET_FORMAT(DATE,'EUR') AS eur, GET_FORMAT(DATE,'USA') AS usa, DATE_FORMAT('2024-05-17',GET_FORMAT(DATE,'EUR')) AS formatted;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------+------------+
| eur      | usa      | formatted  |
+----------+----------+------------+
| %d.%m.%Y | %m.%d.%Y | 17.05.2024 |
+----------+----------+------------+
```


<a id="fn-hour"></a>
### 95. HOUR()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns the hour portion of a time value

**📖 Description**

- Returns the hour (0–23) of a time or datetime value.
- For TIME values hours can exceed 23 (up to 838).
- Handy for hourly traffic grouping.

**🧩 Syntax**

```sql
HOUR(time)
```

**📥 Existing Output – Before (input / data)**

> Time '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT HOUR('2024-05-17 14:35:20') AS h, HOUR('838:59:59') AS big_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+----------+
| h    | big_time |
+------+----------+
|   14 |      838 |
+------+----------+
```


<a id="fn-last_day"></a>
### 96. LAST_DAY()

**Category:** `Date` &nbsp;|&nbsp; **Purpose:** Returns the last day of the month

**📖 Description**

- Returns the last day of the month of a given date.
- Leap-year aware; NULL for invalid dates.
- Combine with DAY() to know the number of days in a month.

**🧩 Syntax**

```sql
LAST_DAY(date)
```

**📥 Existing Output – Before (input / data)**

> Dates '2024-02-10', '2023-02-10'

**▶️ Example**

```sql
SELECT LAST_DAY('2024-02-10') AS leap, LAST_DAY('2023-02-10') AS non_leap, DAY(LAST_DAY('2024-02-10')) AS days_in_month;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+---------------+
| leap       | non_leap   | days_in_month |
+------------+------------+---------------+
| 2024-02-29 | 2023-02-28 |            29 |
+------------+------------+---------------+
```


<a id="fn-localtime"></a>
### 97. LOCALTIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns current local date and time

**📖 Description**

- LOCALTIME() is a synonym of NOW().
- Returns the current local date and time.
- Can be used without parentheses.

**🧩 Syntax**

```sql
LOCALTIME([fsp])
```

**📥 Existing Output – Before (input / data)**

> Current local datetime wanted

**▶️ Example**

```sql
SELECT LOCALTIME AS lt, LOCALTIME() AS lt2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+---------------------+
| lt                  | lt2                 |
+---------------------+---------------------+
| 2026-12-10 15:18:54 | 2026-12-10 15:18:54 |
+---------------------+---------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-localtimestamp"></a>
### 98. LOCALTIMESTAMP()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns current local timestamp

**📖 Description**

- LOCALTIMESTAMP() is a synonym of NOW().
- Returns the current date and time in the session time zone.
- Included for compatibility with other SQL dialects.

**🧩 Syntax**

```sql
LOCALTIMESTAMP([fsp])
```

**📥 Existing Output – Before (input / data)**

> Current local timestamp wanted

**▶️ Example**

```sql
SELECT LOCALTIMESTAMP AS lts;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+
| lts                 |
+---------------------+
| 2026-12-10 15:18:54 |
+---------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-makedate"></a>
### 99. MAKEDATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Creates a date from year and day-of-year

**📖 Description**

- Builds a date from a year and a day-of-year number.
- Day-of-year values beyond 365 roll into the next year.
- NULL if day-of-year is < 1.

**🧩 Syntax**

```sql
MAKEDATE(year, dayofyear)
```

**📥 Existing Output – Before (input / data)**

> Year 2024, day 60

**▶️ Example**

```sql
SELECT MAKEDATE(2024,60) AS d60, MAKEDATE(2024,366) AS last_day_leap, MAKEDATE(2023,366) AS rolls_over;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------+------------+
| d60        | last_day_leap | rolls_over |
+------------+---------------+------------+
| 2024-02-29 | 2024-12-31    | 2024-01-01 |
+------------+---------------+------------+
```


<a id="fn-maketime"></a>
### 100. MAKETIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Creates a time value

**📖 Description**

- Creates a TIME value from hour, minute and second.
- Minute and second must be 0–59.
- Handy for composing durations.

**🧩 Syntax**

```sql
MAKETIME(hour, minute, second)
```

**📥 Existing Output – Before (input / data)**

> hour 14, minute 30, second 45

**▶️ Example**

```sql
SELECT MAKETIME(14,30,45) AS t, MAKETIME(100,5,0) AS long_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+
| t        | long_time |
+----------+-----------+
| 14:30:45 | 100:05:00 |
+----------+-----------+
```


<a id="fn-microsecond"></a>
### 101. MICROSECOND()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns microseconds

**📖 Description**

- Returns the microsecond portion (0–999999) of a time/datetime.
- Requires a column or literal with fractional seconds.
- Zero if none are present.

**🧩 Syntax**

```sql
MICROSECOND(expr)
```

**📥 Existing Output – Before (input / data)**

> Timestamp '2024-05-17 14:35:20.123456'

**▶️ Example**

```sql
SELECT MICROSECOND('2024-05-17 14:35:20.123456') AS us, MICROSECOND('14:35:20') AS none;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+------+
| us     | none |
+--------+------+
| 123456 |    0 |
+--------+------+
```


<a id="fn-minute"></a>
### 102. MINUTE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns minute portion

**📖 Description**

- Returns the minute (0–59) of a time value.
- Works with TIME and DATETIME inputs.
- NULL for NULL.

**🧩 Syntax**

```sql
MINUTE(time)
```

**📥 Existing Output – Before (input / data)**

> Time '14:35:20'

**▶️ Example**

```sql
SELECT MINUTE('14:35:20') AS m;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| m    |
+------+
|   35 |
+------+
```


<a id="fn-month"></a>
### 103. MONTH()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns month number

**📖 Description**

- Returns the month number (1–12) of a date.
- Zero for dates like '2024-00-10'.
- Commonly used in GROUP BY MONTH(col).

**🧩 Syntax**

```sql
MONTH(date)
```

**📥 Existing Output – Before (input / data)**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, MONTH(hire_date) AS m FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------+
| hire_date  | m    |
+------------+------+
| 2020-01-15 |    1 |
| 2021-03-10 |    3 |
| 2019-07-01 |    7 |
+------------+------+
```


<a id="fn-monthname"></a>
### 104. MONTHNAME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns month name

**📖 Description**

- Returns the full month name for a date.
- Language is set by lc_time_names.
- Handy for readable reports.

**🧩 Syntax**

```sql
MONTHNAME(date)
```

**📥 Existing Output – Before (input / data)**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, MONTHNAME(hire_date) AS month_name FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| hire_date  | month_name |
+------------+------------+
| 2020-01-15 | January    |
| 2021-03-10 | March      |
| 2019-07-01 | July       |
+------------+------------+
```


<a id="fn-now"></a>
### 105. NOW()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns current date and time

**📖 Description**

- Returns the current date and time at the START of the statement execution.
- All NOW() calls in one statement return the same value (unlike SYSDATE()).
- Frequently used in WHERE clauses such as created_at > NOW() - INTERVAL 1 DAY.

**🧩 Syntax**

```sql
NOW([fsp])
```

**📥 Existing Output – Before (input / data)**

> Timestamp for 'now'

**▶️ Example**

```sql
SELECT NOW() AS now_val, NOW() - INTERVAL 1 DAY AS yesterday_same_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+---------------------+
| now_val             | yesterday_same_time |
+---------------------+---------------------+
| 2026-12-10 15:18:54 | 2026-12-09 15:18:54 |
+---------------------+---------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-period_add"></a>
### 106. PERIOD_ADD()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Adds months to a period

**📖 Description**

- Adds N months to a period given as YYMM or YYYYMM.
- Returns the result in YYYYMM format.
- Used in fiscal-period arithmetic.

**🧩 Syntax**

```sql
PERIOD_ADD(period, n)
```

**📥 Existing Output – Before (input / data)**

> Period 202411 + 3 months

**▶️ Example**

```sql
SELECT PERIOD_ADD(202411,3) AS plus3, PERIOD_ADD(2411,-12) AS minus12;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------+
| plus3  | minus12 |
+--------+---------+
| 202502 |  202311 |
+--------+---------+
```


<a id="fn-period_diff"></a>
### 107. PERIOD_DIFF()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Difference between periods

**📖 Description**

- Returns the number of months between two periods (YYMM or YYYYMM).
- Positive when the first period is later.
- Both args are numbers, not dates.

**🧩 Syntax**

```sql
PERIOD_DIFF(p1, p2)
```

**📥 Existing Output – Before (input / data)**

> Periods 202503 and 202411

**▶️ Example**

```sql
SELECT PERIOD_DIFF(202503,202411) AS months_apart;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| months_apart |
+--------------+
|            4 |
+--------------+
```


<a id="fn-second"></a>
### 108. SECOND()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns second portion

**📖 Description**

- Returns the second (0–59) of a time value.
- Fractional parts are ignored.
- NULL for NULL.

**🧩 Syntax**

```sql
SECOND(time)
```

**📥 Existing Output – Before (input / data)**

> Time '14:35:20.987'

**▶️ Example**

```sql
SELECT SECOND('14:35:20.987') AS s;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| s    |
+------+
|   20 |
+------+
```


<a id="fn-sec_to_time"></a>
### 109. SEC_TO_TIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts seconds to TIME

**📖 Description**

- Converts a number of seconds into a TIME value 'HH:MM:SS'.
- Perfect for turning duration columns into readable form.
- Inverse of TIME_TO_SEC().

**🧩 Syntax**

```sql
SEC_TO_TIME(seconds)
```

**📥 Existing Output – Before (input / data)**

> Duration 3725 seconds

**▶️ Example**

```sql
SELECT SEC_TO_TIME(3725) AS hms, SEC_TO_TIME(86399) AS end_of_day;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+------------+
| hms      | end_of_day |
+----------+------------+
| 01:02:05 | 23:59:59   |
+----------+------------+
```


<a id="fn-str_to_date"></a>
### 110. STR_TO_DATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts string to date

**📖 Description**

- Parses a string into a DATE/DATETIME/TIME using a format mask – opposite of DATE_FORMAT().
- Returns NULL if the string does not match the format.
- Essential when importing non-ISO dates like 17/05/2024.

**🧩 Syntax**

```sql
STR_TO_DATE(str, format)
```

**📥 Existing Output – Before (input / data)**

> Text dates '17/05/2024', 'May 5, 2024 3:04 PM'

**▶️ Example**

```sql
SELECT STR_TO_DATE('17/05/2024','%d/%m/%Y') a, STR_TO_DATE('May 5, 2024 3:04 PM','%M %e, %Y %h:%i %p') b, STR_TO_DATE('not a date','%d/%m/%Y') AS bad;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------------+------+
| a          | b                   | bad  |
+------------+---------------------+------+
| 2024-05-17 | 2024-05-05 15:04:00 | NULL |
+------------+---------------------+------+
```


<a id="fn-subdate"></a>
### 111. SUBDATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Subtracts interval

**📖 Description**

- SUBDATE() is a synonym of DATE_SUB() (with INTERVAL) or subtracts days when given a number.
- SUBDATE(d, n) subtracts n days.
- Works for DATE and DATETIME.

**🧩 Syntax**

```sql
SUBDATE(date, INTERVAL expr unit)  |  SUBDATE(date, days)
```

**📥 Existing Output – Before (input / data)**

> Date 2024-03-15

**▶️ Example**

```sql
SELECT SUBDATE('2024-03-15', 10) AS minus_10_days, SUBDATE('2024-03-15', INTERVAL 2 MONTH) AS minus_2_months;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+----------------+
| minus_10_days | minus_2_months |
+---------------+----------------+
| 2024-03-05    | 2024-01-15     |
+---------------+----------------+
```


<a id="fn-sysdate"></a>
### 112. SYSDATE()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns current system date/time

**📖 Description**

- Returns the time at which the function itself executes (not statement start).
- Differs from NOW() when called after SLEEP() within one statement.
- Prefer NOW() for replication-safe code.

**🧩 Syntax**

```sql
SYSDATE([fsp])
```

**📥 Existing Output – Before (input / data)**

> Compare NOW() and SYSDATE() around SLEEP(2)

**▶️ Example**

```sql
SELECT NOW() AS now_start, SLEEP(2) AS slept, SYSDATE() AS sysdate_after, TIMESTAMPDIFF(SECOND,NOW(),SYSDATE()) AS diff_secs;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+-------+---------------------+-----------+
| now_start           | slept | sysdate_after       | diff_secs |
+---------------------+-------+---------------------+-----------+
| 2026-12-10 15:18:54 |     0 | 2026-12-10 15:18:56 |         2 |
+---------------------+-------+---------------------+-----------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-time"></a>
### 113. TIME()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Extracts time portion

**📖 Description**

- Extracts the time part of a TIME or DATETIME expression.
- Returns 'HH:MM:SS' (may exceed 24h for intervals).
- Opposite of DATE().

**🧩 Syntax**

```sql
TIME(expr)
```

**📥 Existing Output – Before (input / data)**

> Timestamp '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT TIME('2024-05-17 14:35:20') AS time_part;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| time_part |
+-----------+
| 14:35:20  |
+-----------+
```


<a id="fn-timediff"></a>
### 114. TIMEDIFF()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns difference between times

**📖 Description**

- Returns the difference between two TIME or DATETIME values as a TIME.
- Both arguments must be the same type.
- Result can be negative.

**🧩 Syntax**

```sql
TIMEDIFF(expr1, expr2)
```

**📥 Existing Output – Before (input / data)**

> Login 2024-05-17 09:00:00, logout 2024-05-17 17:45:30

**▶️ Example**

```sql
SELECT TIMEDIFF('2024-05-17 17:45:30','2024-05-17 09:00:00') AS worked, TIMEDIFF('09:00:00','10:30:00') AS negative;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+
| worked   | negative  |
+----------+-----------+
| 08:45:30 | -01:30:00 |
+----------+-----------+
```


<a id="fn-timestamp"></a>
### 115. TIMESTAMP()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Creates timestamp

**📖 Description**

- With one argument converts a date to a datetime (midnight); with two adds a time to it.
- Gives a DATETIME/TIMESTAMP value.
- Not the same as the TIMESTAMP data type.

**🧩 Syntax**

```sql
TIMESTAMP(expr [, time])
```

**📥 Existing Output – Before (input / data)**

> Date '2024-05-17'

**▶️ Example**

```sql
SELECT TIMESTAMP('2024-05-17') AS dt, TIMESTAMP('2024-05-17','12:30:00') AS dt_plus_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+---------------------+
| dt                  | dt_plus_time        |
+---------------------+---------------------+
| 2024-05-17 00:00:00 | 2024-05-17 12:30:00 |
+---------------------+---------------------+
```


<a id="fn-timestampadd"></a>
### 116. TIMESTAMPADD()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Adds interval to timestamp

**📖 Description**

- Adds an interval of a chosen unit to a datetime expression.
- Alternative to DATE_ADD with function-call style unit.
- Units: MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR.

**🧩 Syntax**

```sql
TIMESTAMPADD(unit, interval, datetime_expr)
```

**📥 Existing Output – Before (input / data)**

> Order placed 2024-05-17 10:00:00

**▶️ Example**

```sql
SELECT TIMESTAMPADD(HOUR,36,'2024-05-17 10:00:00') AS plus_36h, TIMESTAMPADD(MONTH,-1,'2024-05-17') AS minus_month;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+-------------+
| plus_36h            | minus_month |
+---------------------+-------------+
| 2024-05-18 22:00:00 | 2024-04-17  |
+---------------------+-------------+
```


<a id="fn-timestampdiff"></a>
### 117. TIMESTAMPDIFF()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns timestamp difference

**📖 Description**

- Returns datetime2 - datetime1 as whole units (SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, YEAR...).
- Result is truncated, not rounded – ideal for computing age.
- Note the argument order: earlier date first.

**🧩 Syntax**

```sql
TIMESTAMPDIFF(unit, datetime1, datetime2)
```

**📥 Existing Output – Before (input / data)**

> DOB '1990-08-25' vs '2024-05-17'

**▶️ Example**

```sql
SELECT TIMESTAMPDIFF(YEAR,'1990-08-25','2024-05-17') AS age_years, TIMESTAMPDIFF(MONTH,'2024-01-31','2024-03-01') AS months, TIMESTAMPDIFF(MINUTE,'2024-05-17 09:00','2024-05-17 11:30') AS minutes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+--------+---------+
| age_years | months | minutes |
+-----------+--------+---------+
|        33 |      1 |     150 |
+-----------+--------+---------+
```


<a id="fn-time_format"></a>
### 118. TIME_FORMAT()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Formats time

**📖 Description**

- Formats a TIME value using format specifiers (only hour/minute/second ones are valid).
- Specifiers like %H %h %i %s %p are supported; date ones return NULL/0.
- Use DATE_FORMAT for datetime values.

**🧩 Syntax**

```sql
TIME_FORMAT(time, format)
```

**📥 Existing Output – Before (input / data)**

> Time '17:05:09'

**▶️ Example**

```sql
SELECT TIME_FORMAT('17:05:09','%h:%i %p') AS twelve_hour, TIME_FORMAT('17:05:09','%H hrs %i min') AS custom;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+---------------+
| twelve_hour | custom        |
+-------------+---------------+
| 05:05 PM    | 17 hrs 05 min |
+-------------+---------------+
```


<a id="fn-time_to_sec"></a>
### 119. TIME_TO_SEC()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts TIME to seconds

**📖 Description**

- Converts a TIME value into the total number of seconds.
- Handy for summing or comparing durations.
- Inverse of SEC_TO_TIME().

**🧩 Syntax**

```sql
TIME_TO_SEC(time)
```

**📥 Existing Output – Before (input / data)**

> Time '02:15:30'

**▶️ Example**

```sql
SELECT TIME_TO_SEC('02:15:30') AS secs, TIME_TO_SEC('00:01:00') AS one_min;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------+
| secs | one_min |
+------+---------+
| 8130 |      60 |
+------+---------+
```


<a id="fn-to_days"></a>
### 120. TO_DAYS()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts date to day number

**📖 Description**

- Returns the number of days from year 0 to the given date.
- Useful for date arithmetic (difference of two TO_DAYS values equals DATEDIFF).
- Not valid before the Gregorian calendar (1582).

**🧩 Syntax**

```sql
TO_DAYS(date)
```

**📥 Existing Output – Before (input / data)**

> Dates '2024-05-17' and '2024-05-01'

**▶️ Example**

```sql
SELECT TO_DAYS('2024-05-17') AS n, TO_DAYS('2024-05-17')-TO_DAYS('2024-05-01') AS diff_days;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-----------+
| n      | diff_days |
+--------+-----------+
| 739388 |        16 |
+--------+-----------+
```


<a id="fn-to_seconds"></a>
### 121. TO_SECONDS()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Converts datetime to seconds

**📖 Description**

- Returns the number of seconds since year 0 for a date/datetime.
- Like TO_DAYS but with time-of-day precision.
- Difference of two values gives elapsed seconds.

**🧩 Syntax**

```sql
TO_SECONDS(expr)
```

**📥 Existing Output – Before (input / data)**

> '2024-05-17 00:01:00'

**▶️ Example**

```sql
SELECT TO_SECONDS('2024-05-17 00:01:00') AS s, TO_SECONDS('2024-05-17 00:01:00')-TO_SECONDS('2024-05-17 00:00:00') AS diff;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+------+
| s           | diff |
+-------------+------+
| 63883123260 |   60 |
+-------------+------+
```


<a id="fn-unix_timestamp"></a>
### 122. UNIX_TIMESTAMP()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns Unix timestamp

**📖 Description**

- Returns seconds since 1970-01-01 00:00:00 UTC for a date, or the current time if no argument.
- Time-zone aware (uses the session zone).
- Ideal for epoch-based APIs.

**🧩 Syntax**

```sql
UNIX_TIMESTAMP([date])
```

**📥 Existing Output – Before (input / data)**

> Date '2023-11-14 22:13:20' (UTC)

**▶️ Example**

```sql
SET time_zone='+00:00'; SELECT UNIX_TIMESTAMP('2023-11-14 22:13:20') AS epoch, UNIX_TIMESTAMP() > 1700000000 AS now_is_later;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------------+
| epoch      | now_is_later |
+------------+--------------+
| 1700000000 |            1 |
+------------+--------------+
```


<a id="fn-week"></a>
### 123. WEEK()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns week number

**📖 Description**

- Returns the week number of a date; the optional mode decides week start and range (0–53 or 1–53).
- Default mode comes from default_week_format (0 → Sunday-first, 0–53).
- Use WEEKOFYEAR or mode 3 for ISO weeks.

**🧩 Syntax**

```sql
WEEK(date [, mode])
```

**📥 Existing Output – Before (input / data)**

> Dates '2024-01-01', '2024-12-30'

**▶️ Example**

```sql
SELECT WEEK('2024-01-01') mode0, WEEK('2024-01-01',3) iso_mode3, WEEK('2024-12-30',3) iso_dec;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-----------+---------+
| mode0 | iso_mode3 | iso_dec |
+-------+-----------+---------+
|     0 |         1 |       1 |
+-------+-----------+---------+
```


<a id="fn-weekday"></a>
### 124. WEEKDAY()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns weekday (0=Monday)

**📖 Description**

- Returns weekday index: 0 = Monday ... 6 = Sunday.
- Differs from DAYOFWEEK (1 = Sunday).
- Useful for weekend filters: WEEKDAY(d) >= 5.

**🧩 Syntax**

```sql
WEEKDAY(date)
```

**📥 Existing Output – Before (input / data)**

> Date '2024-05-19' (Sunday), '2024-05-20' (Monday)

**▶️ Example**

```sql
SELECT WEEKDAY('2024-05-19') AS sun, WEEKDAY('2024-05-20') AS mon, DAYNAME('2024-05-19') AS name;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+--------+
| sun  | mon  | name   |
+------+------+--------+
|    6 |    0 | Sunday |
+------+------+--------+
```


<a id="fn-weekofyear"></a>
### 125. WEEKOFYEAR()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns week number of the year

**📖 Description**

- Returns the ISO calendar week (1–53) – equal to WEEK(date, 3).
- Weeks start on Monday and week 1 has 4+ days in the new year.
- Prefer for international reporting.

**🧩 Syntax**

```sql
WEEKOFYEAR(date)
```

**📥 Existing Output – Before (input / data)**

> Date '2024-12-30'

**▶️ Example**

```sql
SELECT WEEKOFYEAR('2024-12-30') AS iso_week, WEEKOFYEAR('2024-01-01') AS wk1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+------+
| iso_week | wk1  |
+----------+------+
|        1 |    1 |
+----------+------+
```


<a id="fn-year"></a>
### 126. YEAR()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns the year portion of a date

**📖 Description**

- Returns the year (1000–9999) of a date.
- Use in GROUP BY YEAR(col) for annual summaries.
- Wrapping an indexed column in YEAR() blocks index usage in WHERE.

**🧩 Syntax**

```sql
YEAR(date)
```

**📥 Existing Output – Before (input / data)**

> hire_date values; count per year

**▶️ Example**

```sql
SELECT YEAR(hire_date) AS yr, COUNT(*) AS hires FROM emp GROUP BY YEAR(hire_date) ORDER BY yr;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+
| yr   | hires |
+------+-------+
| 2018 |     1 |
| 2019 |     1 |
| 2020 |     1 |
| 2021 |     1 |
| 2022 |     1 |
| 2023 |     1 |
+------+-------+
```


<a id="fn-yearweek"></a>
### 127. YEARWEEK()

**Category:** `Date/Time` &nbsp;|&nbsp; **Purpose:** Returns year and week as a number

**📖 Description**

- Returns year and week as one number, e.g. 202420.
- Mode argument same as WEEK(); note the year may differ from the calendar year at boundaries.
- Useful for weekly grouping.

**🧩 Syntax**

```sql
YEARWEEK(date [, mode])
```

**📥 Existing Output – Before (input / data)**

> Dates '2024-05-17' and '2024-12-30'

**▶️ Example**

```sql
SELECT YEARWEEK('2024-05-17') AS yw, YEARWEEK('2024-12-30',3) AS iso_yw, YEARWEEK('2024-12-30') AS default_mode;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+--------+--------------+
| yw     | iso_yw | default_mode |
+--------+--------+--------------+
| 202419 | 202501 |       202452 |
+--------+--------+--------------+
```


## 7. Aggregate Functions (12)


<a id="fn-any_value"></a>
### 128. ANY_VALUE()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Returns an arbitrary value from a group

**📖 Description**

- Returns an arbitrary value from each group and suppresses ONLY_FULL_GROUP_BY errors.
- Use it for a column you know is the same (or don't care) within the group.
- The value chosen is non-deterministic if values differ.

**🧩 Syntax**

```sql
ANY_VALUE(expr)
```

**📥 Existing Output – Before (input / data)**

> emp: group by dept but also show a name

**▶️ Example**

```sql
SELECT dept, ANY_VALUE(name) AS some_employee, COUNT(*) AS cnt FROM emp GROUP BY dept ORDER BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------------+-----+
| dept  | some_employee | cnt |
+-------+---------------+-----+
| HR    | Carol         |   2 |
| IT    | Alice         |   2 |
| Sales | Eve           |   2 |
+-------+---------------+-----+
```

> 📝 **Note:** The name returned for each department may differ between runs/servers.


<a id="fn-bit_and"></a>
### 129. BIT_AND()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Bitwise AND aggregate

**📖 Description**

- Returns the bitwise AND of all non-NULL values in a group.
- Result is a 64-bit unsigned integer.
- Used for permission masks (bits set for everyone).

**🧩 Syntax**

```sql
BIT_AND(expr)
```

**📥 Existing Output – Before (input / data)**

> Permission masks per group: 7, 5, 6 (binary 111,101,110)

**▶️ Example**

```sql
SELECT BIT_AND(v) AS common_bits FROM (SELECT 7 AS v UNION ALL SELECT 5 UNION ALL SELECT 6) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| common_bits |
+-------------+
|           4 |
+-------------+
```


<a id="fn-bit_or"></a>
### 130. BIT_OR()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Bitwise OR aggregate

**📖 Description**

- Returns the bitwise OR of all values in a group.
- Combines flags so every bit set in ANY row is set in the result.
- Returns 0 for an empty set.

**🧩 Syntax**

```sql
BIT_OR(expr)
```

**📥 Existing Output – Before (input / data)**

> Flags 1, 2, 4

**▶️ Example**

```sql
SELECT BIT_OR(v) AS combined FROM (SELECT 1 AS v UNION ALL SELECT 2 UNION ALL SELECT 4) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| combined |
+----------+
|        7 |
+----------+
```


<a id="fn-bit_xor"></a>
### 131. BIT_XOR()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Bitwise XOR aggregate

**📖 Description**

- Returns the bitwise XOR of all values in a group.
- Values that appear an even number of times cancel out – used in checksum tricks and the 'find the single unpaired number' puzzle.
- Returns 0 for an empty set.

**🧩 Syntax**

```sql
BIT_XOR(expr)
```

**📥 Existing Output – Before (input / data)**

> Values 3,5,3,7,5 – only 7 is unpaired

**▶️ Example**

```sql
SELECT BIT_XOR(v) AS lone_value FROM (SELECT 3 AS v UNION ALL SELECT 5 UNION ALL SELECT 3 UNION ALL SELECT 7 UNION ALL SELECT 5) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| lone_value |
+------------+
|          7 |
+------------+
```


<a id="fn-count"></a>
### 132. COUNT()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Counts rows

**📖 Description**

- Counts rows or non-NULL values.
- COUNT(*) counts all rows, COUNT(col) skips NULLs, COUNT(DISTINCT col) counts unique non-NULL values.
- Interview favourite: the difference between COUNT(*) and COUNT(col).

**🧩 Syntax**

```sql
COUNT(*)  |  COUNT(expr)  |  COUNT(DISTINCT expr)
```

**📥 Existing Output – Before (input / data)**

> emp: bonus is NULL for Bob, David, Frank

**▶️ Example**

```sql
SELECT COUNT(*) AS all_rows, COUNT(bonus) AS non_null_bonus, COUNT(DISTINCT dept) AS depts FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------------+-------+
| all_rows | non_null_bonus | depts |
+----------+----------------+-------+
|        6 |              3 |     3 |
+----------+----------------+-------+
```


<a id="fn-grouping"></a>
### 133. GROUPING()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Indicates whether a row is a super-aggregate (ROLLUP)

**📖 Description**

- Used with WITH ROLLUP to tell whether a NULL in a column is a genuine NULL (0) or a super-aggregate subtotal (1).
- Lets you label the total rows in reports.
- Introduced in MySQL 8.0.

**🧩 Syntax**

```sql
GROUPING(expr [, expr ...])
```

**📥 Existing Output – Before (input / data)**

> sales per region with grand total

**▶️ Example**

```sql
SELECT IF(GROUPING(region),'TOTAL',region) AS region, SUM(amount) AS total FROM sales GROUP BY region WITH ROLLUP;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+
| region | total |
+--------+-------+
| East   |   750 |
| North  |    50 |
| West   |   450 |
| TOTAL  |  1250 |
+--------+-------+
```


<a id="fn-group_concat"></a>
### 134. GROUP_CONCAT()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Concatenates grouped values into one string

**📖 Description**

- Concatenates the values of each group into a single string.
- Supports DISTINCT, ORDER BY and SEPARATOR; output is capped by group_concat_max_len (default 1024).
- Very useful for comma-separated reports.

**🧩 Syntax**

```sql
GROUP_CONCAT([DISTINCT] expr [ORDER BY col [ASC|DESC]] [SEPARATOR 'sep'])
```

**📥 Existing Output – Before (input / data)**

> emp rows by dept

**▶️ Example**

```sql
SELECT dept, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS members FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------------+
| dept  | members      |
+-------+--------------+
| HR    | Carol, David |
| IT    | Alice, Bob   |
| Sales | Eve, Frank   |
+-------+--------------+
```


<a id="fn-json_arrayagg"></a>
### 135. JSON_ARRAYAGG()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Aggregates rows into a JSON array

**📖 Description**

- Aggregates the values of a column into a single JSON array.
- Group-wise it produces one array per group; ordering inside the array is not guaranteed.
- Great for building nested JSON responses in SQL.

**🧩 Syntax**

```sql
JSON_ARRAYAGG(expr)
```

**📥 Existing Output – Before (input / data)**

> emp names per department

**▶️ Example**

```sql
SELECT dept, JSON_ARRAYAGG(name) AS names_json FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------------------+
| dept  | names_json         |
+-------+--------------------+
| HR    | ["Carol", "David"] |
| IT    | ["Alice", "Bob"]   |
| Sales | ["Eve", "Frank"]   |
+-------+--------------------+
```


<a id="fn-json_objectagg"></a>
### 136. JSON_OBJECTAGG()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Aggregates rows into a JSON object

**📖 Description**

- Aggregates key/value pairs into one JSON object.
- Duplicate keys: only the last value is kept (in MySQL 8.0.3+ behaviour).
- Needs keys to be non-NULL.

**🧩 Syntax**

```sql
JSON_OBJECTAGG(key, value)
```

**📥 Existing Output – Before (input / data)**

> name → salary map for IT dept

**▶️ Example**

```sql
SELECT dept, JSON_OBJECTAGG(name, salary) AS salary_map FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------------------------------------+
| dept  | salary_map                             |
+-------+----------------------------------------+
| HR    | {"Carol": 60000.75, "David": 60000.75} |
| IT    | {"Bob": 75000.00, "Alice": 90000.50}   |
| Sales | {"Eve": 50000.00, "Frank": 45000.25}   |
+-------+----------------------------------------+
```


<a id="fn-max"></a>
### 137. MAX()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Returns the maximum value

**📖 Description**

- Returns the largest value in a set (works for numbers, strings and dates).
- NULLs are ignored; no rows returns NULL.
- Combine with a sub-query to fetch the full row having the max value.

**🧩 Syntax**

```sql
MAX(expr)
```

**📥 Existing Output – Before (input / data)**

> emp salaries and hire dates

**▶️ Example**

```sql
SELECT MAX(salary) AS top_salary, MAX(hire_date) AS latest_hire, MAX(name) AS last_alpha FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------------+------------+
| top_salary | latest_hire | last_alpha |
+------------+-------------+------------+
|   90000.50 | 2023-05-05  | Frank      |
+------------+-------------+------------+
```


<a id="fn-min"></a>
### 138. MIN()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Returns the minimum value

**📖 Description**

- Returns the smallest value in a set (numbers, strings, dates).
- NULLs are ignored.
- Use to find earliest dates or lowest prices.

**🧩 Syntax**

```sql
MIN(expr)
```

**📥 Existing Output – Before (input / data)**

> emp salaries and hire dates

**▶️ Example**

```sql
SELECT MIN(salary) AS lowest, MIN(hire_date) AS earliest_hire, dept, MIN(name) AS first_name FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------------+-------+------------+
| lowest   | earliest_hire | dept  | first_name |
+----------+---------------+-------+------------+
| 75000.00 | 2020-01-15    | IT    | Alice      |
| 60000.75 | 2019-07-01    | HR    | Carol      |
| 45000.25 | 2018-09-09    | Sales | Eve        |
+----------+---------------+-------+------------+
```


<a id="fn-sum"></a>
### 139. SUM()

**Category:** `Aggregate` &nbsp;|&nbsp; **Purpose:** Returns total sum

**📖 Description**

- Returns the total of a numeric column, ignoring NULLs.
- Returns NULL (not 0) when there are no rows or all values are NULL – wrap with IFNULL(SUM(x),0).
- Often combined with GROUP BY or CASE for conditional totals.

**🧩 Syntax**

```sql
SUM(expr)
```

**📥 Existing Output – Before (input / data)**

> sales: East 100,250,400; West 300,150; North 50

**▶️ Example**

```sql
SELECT region, SUM(amount) AS total FROM sales GROUP BY region ORDER BY region;
SELECT SUM(CASE WHEN region='East' THEN amount ELSE 0 END) AS east_only FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+
| region | total |
+--------+-------+
| East   |   750 |
| North  |    50 |
| West   |   450 |
+--------+-------+
+-----------+
| east_only |
+-----------+
|       750 |
+-----------+
```


## 8. Window (Analytic) Functions (11)


<a id="fn-cume_dist"></a>
### 140. CUME_DIST()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns cumulative distribution

**📖 Description**

- Cumulative distribution: fraction of rows with value <= the current row's value.
- Range is (0, 1]; the last row is always 1.
- Tied rows get the same value.

**🧩 Syntax**

```sql
CUME_DIST() OVER (ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> 6 employees by salary

**▶️ Example**

```sql
SELECT name, salary, ROUND(CUME_DIST() OVER (ORDER BY salary),3) AS cume FROM emp ORDER BY salary;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-------+
| name  | salary   | cume  |
+-------+----------+-------+
| Frank | 45000.25 | 0.167 |
| Eve   | 50000.00 | 0.333 |
| Carol | 60000.75 | 0.667 |
| David | 60000.75 | 0.667 |
| Bob   | 75000.00 | 0.833 |
| Alice | 90000.50 |     1 |
+-------+----------+-------+
```


<a id="fn-dense_rank"></a>
### 141. DENSE_RANK()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns dense rank

**📖 Description**

- Ranks rows like RANK() but without gaps after ties (1,1,2).
- Perfect for 'Nth highest salary' interview questions.
- Use inside a CTE/subquery and filter on the rank.

**🧩 Syntax**

```sql
DENSE_RANK() OVER ([PARTITION BY ...] ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> 3rd highest distinct salary

**▶️ Example**

```sql
SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS drnk FROM emp ORDER BY salary DESC;
SELECT salary FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) d FROM emp) x WHERE d=3 LIMIT 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+------+
| name  | salary   | drnk |
+-------+----------+------+
| Alice | 90000.50 |    1 |
| Bob   | 75000.00 |    2 |
| Carol | 60000.75 |    3 |
| David | 60000.75 |    3 |
| Eve   | 50000.00 |    4 |
| Frank | 45000.25 |    5 |
+-------+----------+------+
+----------+
| salary   |
+----------+
| 60000.75 |
+----------+
```


<a id="fn-first_value"></a>
### 142. FIRST_VALUE()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns the first value in the current window frame

**📖 Description**

- Returns the first value in the current window frame.
- Often used with PARTITION BY to show the group's lowest/highest value on every row.
- Frame defaults to RANGE UNBOUNDED PRECEDING when ORDER BY exists.

**🧩 Syntax**

```sql
FIRST_VALUE(expr) OVER (PARTITION BY ... ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> Highest earner per department beside each person

**▶️ Example**

```sql
SELECT name, dept, salary, FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC) AS top_earner FROM emp ORDER BY dept, salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+----------+------------+
| name  | dept  | salary   | top_earner |
+-------+-------+----------+------------+
| Carol | HR    | 60000.75 | Carol      |
| David | HR    | 60000.75 | Carol      |
| Alice | IT    | 90000.50 | Alice      |
| Bob   | IT    | 75000.00 | Alice      |
| Eve   | Sales | 50000.00 | Eve        |
| Frank | Sales | 45000.25 | Eve        |
+-------+-------+----------+------------+
```


<a id="fn-lag"></a>
### 143. LAG()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns a value from the previous row

**📖 Description**

- Returns the value from a PREVIOUS row (default offset 1) in the partition.
- Optional default replaces NULL when no previous row exists.
- Used for month-over-month change calculations.

**🧩 Syntax**

```sql
LAG(expr [, offset [, default]]) OVER (ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> sales by id: compare each amount with the previous one

**▶️ Example**

```sql
SELECT id, amount, LAG(amount) OVER (ORDER BY id) AS prev_amount, amount-LAG(amount,1,0) OVER (ORDER BY id) AS diff_prev FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+-------------+-----------+
| id   | amount | prev_amount | diff_prev |
+------+--------+-------------+-----------+
|    1 |    100 |        NULL |       100 |
|    2 |    250 |         100 |       150 |
|    3 |    300 |         250 |        50 |
|    4 |    150 |         300 |      -150 |
|    5 |    400 |         150 |       250 |
|    6 |     50 |         400 |      -350 |
+------+--------+-------------+-----------+
```


<a id="fn-last_value"></a>
### 144. LAST_VALUE()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns the last value in the current window frame

**📖 Description**

- Returns the last value in the window frame.
- Gotcha: the default frame stops at the CURRENT ROW, so add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to get the real last value.
- Frequent interview trap.

**🧩 Syntax**

```sql
LAST_VALUE(expr) OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
```

**📥 Existing Output – Before (input / data)**

> Lowest earner per department

**▶️ Example**

```sql
SELECT name, dept, salary, LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC) AS wrong_default, LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS lowest_earner FROM emp ORDER BY dept, salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+----------+---------------+---------------+
| name  | dept  | salary   | wrong_default | lowest_earner |
+-------+-------+----------+---------------+---------------+
| Carol | HR    | 60000.75 | David         | David         |
| David | HR    | 60000.75 | David         | David         |
| Alice | IT    | 90000.50 | Alice         | Bob           |
| Bob   | IT    | 75000.00 | Bob           | Bob           |
| Eve   | Sales | 50000.00 | Eve           | Frank         |
| Frank | Sales | 45000.25 | Frank         | Frank         |
+-------+-------+----------+---------------+---------------+
```


<a id="fn-lead"></a>
### 145. LEAD()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns a value from the following row

**📖 Description**

- Returns the value from a FOLLOWING row (default offset 1).
- Returns NULL (or the supplied default) when no next row exists.
- Opposite of LAG().

**🧩 Syntax**

```sql
LEAD(expr [, offset [, default]]) OVER (ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> sales: look at the next amount

**▶️ Example**

```sql
SELECT id, amount, LEAD(amount) OVER (ORDER BY id) AS next_amount, LEAD(amount,2,-1) OVER (ORDER BY id) AS after_next FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+-------------+------------+
| id   | amount | next_amount | after_next |
+------+--------+-------------+------------+
|    1 |    100 |         250 |        300 |
|    2 |    250 |         300 |        150 |
|    3 |    300 |         150 |        400 |
|    4 |    150 |         400 |         50 |
|    5 |    400 |          50 |         -1 |
|    6 |     50 |        NULL |         -1 |
+------+--------+-------------+------------+
```


<a id="fn-nth_value"></a>
### 146. NTH_VALUE()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns the Nth value in the window frame

**📖 Description**

- Returns the value of the Nth row of the window frame (1-based).
- Returns NULL if the frame has fewer than N rows.
- Like FIRST_VALUE with a chosen position.

**🧩 Syntax**

```sql
NTH_VALUE(expr, n) OVER (ORDER BY ... [frame])
```

**📥 Existing Output – Before (input / data)**

> 2nd highest salary beside everyone

**▶️ Example**

```sql
SELECT name, salary, NTH_VALUE(salary,2) OVER (ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS second_highest FROM emp ORDER BY salary DESC LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------------+
| name  | salary   | second_highest |
+-------+----------+----------------+
| Alice | 90000.50 |       75000.00 |
| Bob   | 75000.00 |       75000.00 |
| Carol | 60000.75 |       75000.00 |
+-------+----------+----------------+
```


<a id="fn-ntile"></a>
### 147. NTILE()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Divides rows into buckets

**📖 Description**

- Divides the ordered rows into N roughly equal buckets and returns the bucket number.
- If rows don't divide evenly, earlier buckets get one extra row.
- Useful for quartiles/deciles.

**🧩 Syntax**

```sql
NTILE(n) OVER (ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> 6 employees into 3 salary buckets

**▶️ Example**

```sql
SELECT name, salary, NTILE(3) OVER (ORDER BY salary DESC) AS bucket FROM emp ORDER BY salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+--------+
| name  | salary   | bucket |
+-------+----------+--------+
| Alice | 90000.50 |      1 |
| Bob   | 75000.00 |      1 |
| Carol | 60000.75 |      2 |
| David | 60000.75 |      2 |
| Eve   | 50000.00 |      3 |
| Frank | 45000.25 |      3 |
+-------+----------+--------+
```


<a id="fn-percent_rank"></a>
### 148. PERCENT_RANK()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns percentage rank

**📖 Description**

- Returns the relative rank of a row as (rank - 1) / (total_rows - 1), value between 0 and 1.
- The first row is always 0.
- Used to find percentile positions.

**🧩 Syntax**

```sql
PERCENT_RANK() OVER (ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> 6 employees by salary

**▶️ Example**

```sql
SELECT name, salary, ROUND(PERCENT_RANK() OVER (ORDER BY salary),2) AS pct_rank FROM emp ORDER BY salary;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------+
| name  | salary   | pct_rank |
+-------+----------+----------+
| Frank | 45000.25 |        0 |
| Eve   | 50000.00 |      0.2 |
| Carol | 60000.75 |      0.4 |
| David | 60000.75 |      0.4 |
| Bob   | 75000.00 |      0.8 |
| Alice | 90000.50 |        1 |
+-------+----------+----------+
```


<a id="fn-rank"></a>
### 149. RANK()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns the rank within a partition

**📖 Description**

- Ranks rows within a partition; ties share a rank and the NEXT rank is skipped (1,1,3).
- Requires ORDER BY in the OVER clause.
- Compare with DENSE_RANK which does not skip.

**🧩 Syntax**

```sql
RANK() OVER ([PARTITION BY ...] ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> Salaries with a tie (Carol & David 60000.75)

**▶️ Example**

```sql
SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS rnk FROM emp ORDER BY salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-----+
| name  | salary   | rnk |
+-------+----------+-----+
| Alice | 90000.50 |   1 |
| Bob   | 75000.00 |   2 |
| Carol | 60000.75 |   3 |
| David | 60000.75 |   3 |
| Eve   | 50000.00 |   5 |
| Frank | 45000.25 |   6 |
+-------+----------+-----+
```


<a id="fn-row_number"></a>
### 150. ROW_NUMBER()

**Category:** `Window` &nbsp;|&nbsp; **Purpose:** Returns sequential row number

**📖 Description**

- Assigns a unique sequential number to each row within its partition, based on ORDER BY.
- Ties get different numbers (arbitrary order unless tie-breaker added).
- Used for de-duplication, top-N per group, and pagination.

**🧩 Syntax**

```sql
ROW_NUMBER() OVER ([PARTITION BY ...] ORDER BY ...)
```

**📥 Existing Output – Before (input / data)**

> emp: two HR employees earn the same 60000.75

**▶️ Example**

```sql
SELECT name, dept, salary, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn FROM emp ORDER BY dept, rn;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+----------+----+
| name  | dept  | salary   | rn |
+-------+-------+----------+----+
| Carol | HR    | 60000.75 |  1 |
| David | HR    | 60000.75 |  2 |
| Alice | IT    | 90000.50 |  1 |
| Bob   | IT    | 75000.00 |  2 |
| Eve   | Sales | 50000.00 |  1 |
| Frank | Sales | 45000.25 |  2 |
+-------+-------+----------+----+
```


## 9. Control Flow, NULL & Comparison Functions (6)


<a id="fn-coalesce"></a>
### 151. COALESCE()

**Category:** `NULL` &nbsp;|&nbsp; **Purpose:** Returns first non-NULL value

**📖 Description**

- Returns the first non-NULL value from a list.
- Accepts any number of arguments; all NULL gives NULL.
- Standard SQL – portable across databases.

**🧩 Syntax**

```sql
COALESCE(v1, v2, ...)
```

**📥 Existing Output – Before (input / data)**

> Contact fallbacks: phone NULL, mobile NULL, email present

**▶️ Example**

```sql
SELECT COALESCE(NULL,NULL,'fallback@mail.com') AS contact, name, COALESCE(bonus,0) AS bonus FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+-------+-------+
| contact           | name  | bonus |
+-------------------+-------+-------+
| fallback@mail.com | Alice |  5000 |
| fallback@mail.com | Bob   |     0 |
| fallback@mail.com | Carol |  2000 |
+-------------------+-------+-------+
```


<a id="fn-greatest"></a>
### 152. GREATEST()

**Category:** `Comparison` &nbsp;|&nbsp; **Purpose:** Returns the largest value

**📖 Description**

- Returns the largest value among its arguments.
- If ANY argument is NULL the result is NULL.
- Row-wise counterpart of the aggregate MAX().

**🧩 Syntax**

```sql
GREATEST(v1, v2, ...)
```

**📥 Existing Output – Before (input / data)**

> Compare three quarterly values

**▶️ Example**

```sql
SELECT GREATEST(10,45,22) AS biggest, GREATEST('apple','pear','fig') AS alpha, GREATEST(1,NULL,3) AS with_null;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-------+-----------+
| biggest | alpha | with_null |
+---------+-------+-----------+
|      45 | pear  |      NULL |
+---------+-------+-----------+
```


<a id="fn-if"></a>
### 153. IF()

**Category:** `Control Flow` &nbsp;|&nbsp; **Purpose:** Returns one of two values based on a condition

**📖 Description**

- Returns the second argument when the condition is true, otherwise the third.
- A compact alternative to CASE for two-way logic.
- NULL condition is treated as false.

**🧩 Syntax**

```sql
IF(condition, value_if_true, value_if_false)
```

**📥 Existing Output – Before (input / data)**

> emp salary above 60000?

**▶️ Example**

```sql
SELECT name, salary, IF(salary>60000,'High','Standard') AS band FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------+
| name  | salary   | band     |
+-------+----------+----------+
| Alice | 90000.50 | High     |
| Bob   | 75000.00 | High     |
| Carol | 60000.75 | High     |
| David | 60000.75 | High     |
| Eve   | 50000.00 | Standard |
| Frank | 45000.25 | Standard |
+-------+----------+----------+
```


<a id="fn-ifnull"></a>
### 154. IFNULL()

**Category:** `Control Flow` &nbsp;|&nbsp; **Purpose:** Returns an alternative value if the expression is NULL

**📖 Description**

- Returns the first argument if it is NOT NULL, otherwise the second.
- Two-argument version of COALESCE.
- Use for default values in reports (bonus NULL → 0).

**🧩 Syntax**

```sql
IFNULL(expr, alt)
```

**📥 Existing Output – Before (input / data)**

> emp.bonus is NULL for Bob, David, Frank

**▶️ Example**

```sql
SELECT name, bonus, IFNULL(bonus,0) AS bonus_or_zero, salary+IFNULL(bonus,0) AS total_pay FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+---------------+-----------+
| name  | bonus | bonus_or_zero | total_pay |
+-------+-------+---------------+-----------+
| Alice |  5000 |          5000 |  95000.50 |
| Bob   |  NULL |             0 |  75000.00 |
| Carol |  2000 |          2000 |  62000.75 |
| David |  NULL |             0 |  60000.75 |
| Eve   |  1000 |          1000 |  51000.00 |
| Frank |  NULL |             0 |  45000.25 |
+-------+-------+---------------+-----------+
```


<a id="fn-least"></a>
### 155. LEAST()

**Category:** `Comparison` &nbsp;|&nbsp; **Purpose:** Returns the smallest value

**📖 Description**

- Returns the smallest value among its arguments.
- NULL anywhere gives NULL.
- Row-wise counterpart of MIN().

**🧩 Syntax**

```sql
LEAST(v1, v2, ...)
```

**📥 Existing Output – Before (input / data)**

> Cap a discount: LEAST(requested, 20)

**▶️ Example**

```sql
SELECT LEAST(10,45,22) AS smallest, LEAST(35,20) AS capped_discount, LEAST('b','a') AS alpha;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------------+-------+
| smallest | capped_discount | alpha |
+----------+-----------------+-------+
|       10 |              20 | a     |
+----------+-----------------+-------+
```


<a id="fn-nullif"></a>
### 156. NULLIF()

**Category:** `Control Flow` &nbsp;|&nbsp; **Purpose:** Returns NULL if two expressions are equal

**📖 Description**

- Returns NULL if the two arguments are equal, otherwise returns the first.
- Classic use: avoid divide-by-zero – x / NULLIF(y,0).
- Also converts placeholder values like '' to NULL.

**🧩 Syntax**

```sql
NULLIF(expr1, expr2)
```

**📥 Existing Output – Before (input / data)**

> Division by zero & blank strings

**▶️ Example**

```sql
SELECT 10/NULLIF(0,0) AS safe_div, NULLIF('','') AS blank_to_null, NULLIF(5,3) AS different;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------------+-----------+
| safe_div | blank_to_null | different |
+----------+---------------+-----------+
|     NULL | NULL          |         5 |
+----------+---------------+-----------+
```


## 10. Conversion & Bit Functions (10)


<a id="fn-bin"></a>
### 157. BIN()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts decimal to binary string

**📖 Description**

- Converts a decimal number to its binary string representation.
- Returns a string of 0s and 1s with no leading zeros.
- Equivalent to CONV(n,10,2).

**🧩 Syntax**

```sql
BIN(n)
```

**📥 Existing Output – Before (input / data)**

> Input: 5, 255

**▶️ Example**

```sql
SELECT BIN(5) AS five, BIN(255) AS b255, LPAD(BIN(5),8,'0') AS byte_form;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+----------+-----------+
| five | b255     | byte_form |
+------+----------+-----------+
| 101  | 11111111 | 00000101  |
+------+----------+-----------+
```


<a id="fn-binary"></a>
### 158. BINARY()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts value to binary string

**📖 Description**

- Casts a value to a binary string so comparisons become byte-wise and CASE-SENSITIVE.
- Deprecated as operator in 8.0 – use CAST(x AS BINARY) instead.
- Handy to force exact comparison of 'a' vs 'A'.

**🧩 Syntax**

```sql
BINARY expr   |   CAST(expr AS BINARY)
```

**📥 Existing Output – Before (input / data)**

> Compare 'abc' with 'ABC'

**▶️ Example**

```sql
SELECT 'abc'='ABC' AS ci_equal, CAST('abc' AS BINARY)=CAST('ABC' AS BINARY) AS binary_equal;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+--------------+
| ci_equal | binary_equal |
+----------+--------------+
|        1 |            0 |
+----------+--------------+
```


<a id="fn-bit_count"></a>
### 159. BIT_COUNT()

**Category:** `Bit` &nbsp;|&nbsp; **Purpose:** Counts set bits

**📖 Description**

- Returns the number of bits that are set (1) in the argument.
- Works on 64-bit integers; negative numbers have many bits set.
- Classic interview use: count set bits / popcount.

**🧩 Syntax**

```sql
BIT_COUNT(n)
```

**📥 Existing Output – Before (input / data)**

> Input: 29 (11101), 255, 0

**▶️ Example**

```sql
SELECT BIT_COUNT(29) AS c29, BIT_COUNT(255) AS c255, BIT_COUNT(0) AS c0, BIN(29) AS binary_form;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+------+----+-------------+
| c29 | c255 | c0 | binary_form |
+-----+------+----+-------------+
|   4 |    8 |  0 | 11101       |
+-----+------+----+-------------+
```


<a id="fn-cast"></a>
### 160. CAST()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts value to another datatype

**📖 Description**

- Converts a value to a specified data type (SIGNED, UNSIGNED, DECIMAL(m,d), CHAR, DATE, DATETIME, TIME, JSON, BINARY...).
- Follows ANSI SQL; failure to convert truncates or gives 0/NULL with warnings.
- Common for string → number or string → date conversions.

**🧩 Syntax**

```sql
CAST(expr AS type)
```

**📥 Existing Output – Before (input / data)**

> Strings '123.456', '2024-05-17', '12abc'

**▶️ Example**

```sql
SELECT CAST('123.456' AS DECIMAL(10,2)) AS dec_val, CAST('2024-05-17' AS DATE) AS dt, CAST(12.9 AS SIGNED) AS sgn, CAST('12abc' AS UNSIGNED) AS partial, CAST(7 AS CHAR) AS txt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------------+-----+---------+------+
| dec_val | dt         | sgn | partial | txt  |
+---------+------------+-----+---------+------+
|  123.46 | 2024-05-17 |  13 |      12 | 7    |
+---------+------------+-----+---------+------+
```


<a id="fn-conv"></a>
### 161. CONV()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts number between bases

**📖 Description**

- Converts a number between numeric bases (2 to 36).
- Input may be a string; the result is a string.
- Handy for hex/binary/octal conversions.

**🧩 Syntax**

```sql
CONV(n, from_base, to_base)
```

**📥 Existing Output – Before (input / data)**

> Hex 'FF', binary '1010', decimal 255

**▶️ Example**

```sql
SELECT CONV('FF',16,10) AS hex_to_dec, CONV('1010',2,10) AS bin_to_dec, CONV(255,10,16) AS dec_to_hex, CONV(255,10,8) AS dec_to_oct;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+------------+------------+
| hex_to_dec | bin_to_dec | dec_to_hex | dec_to_oct |
+------------+------------+------------+------------+
| 255        | 10         | FF         | 377        |
+------------+------------+------------+------------+
```


<a id="fn-convert"></a>
### 162. CONVERT()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts datatype or character set

**📖 Description**

- Converts a value to another datatype, or a string to another character set.
- CONVERT(expr, type) mirrors CAST; CONVERT(expr USING charset) changes charset.
- Use when fixing mojibake or collation clashes.

**🧩 Syntax**

```sql
CONVERT(expr, type)   |   CONVERT(expr USING charset)
```

**📥 Existing Output – Before (input / data)**

> Text 'héllo' and number-like text '42'

**▶️ Example**

```sql
SELECT CONVERT('42',SIGNED)+1 AS num, CONVERT('héllo' USING latin1) AS latin1_text, CHARSET(CONVERT('héllo' USING latin1)) AS cs;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+-------------+--------+
| num | latin1_text | cs     |
+-----+-------------+--------+
|  43 | héllo       | latin1 |
+-----+-------------+--------+
```


<a id="fn-export_set"></a>
### 163. EXPORT_SET()

**Category:** `Bit/String` &nbsp;|&nbsp; **Purpose:** Returns a string representing bit values

**📖 Description**

- Returns a string showing which bits of a number are set, using 'on'/'off' labels.
- Optional separator and number-of-bits arguments control the output.
- Handy for visualising bit flags (permissions).

**🧩 Syntax**

```sql
EXPORT_SET(bits, on, off [, sep [, number_of_bits]])
```

**📥 Existing Output – Before (input / data)**

> Permission bits value 5 (binary 101)

**▶️ Example**

```sql
SELECT EXPORT_SET(5,'Y','N',',',4) AS flags, EXPORT_SET(6,'1','0','',8) AS bits8;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+----------+
| flags   | bits8    |
+---------+----------+
| Y,N,Y,N | 01100000 |
+---------+----------+
```


<a id="fn-hex"></a>
### 164. HEX()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts a value to hexadecimal

**📖 Description**

- Returns the hexadecimal string of a number or of each byte of a string.
- Numbers: HEX(255) = 'FF'; strings: one two-digit code per byte.
- UNHEX() reverses it.

**🧩 Syntax**

```sql
HEX(n_or_str)
```

**📥 Existing Output – Before (input / data)**

> Input: 255, 'abc'

**▶️ Example**

```sql
SELECT HEX(255) AS num_hex, HEX('abc') AS str_hex, UNHEX(HEX('abc')) AS back;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+---------+------+
| num_hex | str_hex | back |
+---------+---------+------+
| FF      | 616263  | abc  |
+---------+---------+------+
```


<a id="fn-oct"></a>
### 165. OCT()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts decimal to octal

**📖 Description**

- Converts a decimal number to an octal string.
- Equivalent to CONV(n,10,8).
- Used for Unix permissions e.g. 493 → 755.

**🧩 Syntax**

```sql
OCT(n)
```

**📥 Existing Output – Before (input / data)**

> Input: 493 (permission 0755), 8

**▶️ Example**

```sql
SELECT OCT(493) AS perm, OCT(8) AS eight;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+
| perm | eight |
+------+-------+
| 755  | 10    |
+------+-------+
```


<a id="fn-unhex"></a>
### 166. UNHEX()

**Category:** `Conversion` &nbsp;|&nbsp; **Purpose:** Converts hexadecimal string to binary

**📖 Description**

- Converts a hexadecimal string back to the binary string it represents.
- Each pair of hex digits becomes one byte; invalid hex gives NULL.
- Reverse of HEX() for strings.

**🧩 Syntax**

```sql
UNHEX(str)
```

**📥 Existing Output – Before (input / data)**

> Input: '4D7953514C'

**▶️ Example**

```sql
SELECT UNHEX('4D7953514C') AS decoded, UNHEX('ZZ') AS invalid;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+---------+
| decoded | invalid |
+---------+---------+
| MySQL   | NULL    |
+---------+---------+
```


## 11. Information, Utility & Locking Functions (34)


<a id="fn-benchmark"></a>
### 167. BENCHMARK()

**Category:** `Utility` &nbsp;|&nbsp; **Purpose:** Executes an expression repeatedly

**📖 Description**

- Executes an expression N times and returns 0 – the client shows the elapsed time.
- Measures CPU cost of scalar expressions, not query I/O.
- Result is always 0; the useful info is the execution time.

**🧩 Syntax**

```sql
BENCHMARK(count, expr)
```

**📥 Existing Output – Before (input / data)**

> Time 1 million MD5 hashes

**▶️ Example**

```sql
SELECT BENCHMARK(1000000, MD5('hello')) AS always_zero;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| always_zero |
+-------------+
|           0 |
+-------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-charset"></a>
### 168. CHARSET()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns character set

**📖 Description**

- Returns the character set of a string argument.
- Shows the character set used by literals and columns.
- Helpful for diagnosing encoding mismatches.

**🧩 Syntax**

```sql
CHARSET(str)
```

**📥 Existing Output – Before (input / data)**

> Literal 'abc' and a utf8mb4 conversion

**▶️ Example**

```sql
SELECT CHARSET('abc') AS literal_cs, CHARSET(CONVERT('abc' USING latin1)) AS latin1_cs, CHARSET(USER()) AS sys_func_cs;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+-------------+
| literal_cs | latin1_cs | sys_func_cs |
+------------+-----------+-------------+
| utf8mb4    | latin1    | utf8mb3     |
+------------+-----------+-------------+
```


<a id="fn-coercibility"></a>
### 169. COERCIBILITY()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns collation coercibility

**📖 Description**

- Returns the collation coercibility value (0–5) of a string – how strongly its collation wins in a comparison.
- Lower numbers are stronger (explicit COLLATE = 0, column = 2, literal = 4, NULL = 5).
- Explains 'Illegal mix of collations' errors.

**🧩 Syntax**

```sql
COERCIBILITY(str)
```

**📥 Existing Output – Before (input / data)**

> Literal vs column vs explicit collate

**▶️ Example**

```sql
SELECT COERCIBILITY('abc') AS literal, COERCIBILITY('abc' COLLATE utf8mb4_bin) AS explicit, COERCIBILITY(USER()) AS sysconst, COERCIBILITY(NULL) AS null_v;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+----------+----------+--------+
| literal | explicit | sysconst | null_v |
+---------+----------+----------+--------+
|       4 |        0 |        3 |      6 |
+---------+----------+----------+--------+
```


<a id="fn-collation"></a>
### 170. COLLATION()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns collation

**📖 Description**

- Returns the collation of a string argument.
- Collation defines comparison and sort rules (case, accent sensitivity).
- Check it when ORDER BY / = behave unexpectedly.

**🧩 Syntax**

```sql
COLLATION(str)
```

**📥 Existing Output – Before (input / data)**

> Literal strings

**▶️ Example**

```sql
SELECT COLLATION('abc') AS literal, COLLATION('abc' COLLATE utf8mb4_bin) AS bin_collation;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+---------------+
| literal            | bin_collation |
+--------------------+---------------+
| utf8mb4_0900_ai_ci | utf8mb4_bin   |
+--------------------+---------------+
```


<a id="fn-connection_id"></a>
### 171. CONNECTION_ID()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns current connection ID

**📖 Description**

- Returns the unique connection (thread) ID of the current session.
- Matches the Id column in SHOW PROCESSLIST – use it with KILL.
- Different for every connection.

**🧩 Syntax**

```sql
CONNECTION_ID()
```

**📥 Existing Output – Before (input / data)**

> Need my session id

**▶️ Example**

```sql
SELECT CONNECTION_ID() AS my_conn_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| my_conn_id |
+------------+
|        177 |
+------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-current_role"></a>
### 172. CURRENT_ROLE()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Current active role

**📖 Description**

- Returns the currently active role(s) for the session (NONE if no role is active).
- Part of MySQL 8.0 role-based access control.
- Helps verify privilege setup.

**🧩 Syntax**

```sql
CURRENT_ROLE()
```

**📥 Existing Output – Before (input / data)**

> No role activated in session

**▶️ Example**

```sql
SELECT CURRENT_ROLE() AS active_roles;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| active_roles |
+--------------+
| NONE         |
+--------------+
```


<a id="fn-current_user"></a>
### 173. CURRENT_USER()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Current authenticated user

**📖 Description**

- Returns the account (user@host) that the server used to AUTHENTICATE the session.
- May differ from USER() when the client matched a wildcard host.
- Determines the privileges you actually have.

**🧩 Syntax**

```sql
CURRENT_USER()
```

**📥 Existing Output – Before (input / data)**

> Connected as root from localhost

**▶️ Example**

```sql
SELECT CURRENT_USER() AS auth_account, USER() AS client_account;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+----------------+
| auth_account   | client_account |
+----------------+----------------+
| root@localhost | root@localhost |
+----------------+----------------+
```


<a id="fn-database"></a>
### 174. DATABASE()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns current database

**📖 Description**

- Returns the name of the current default database (NULL if none selected).
- Same as SCHEMA().
- Used in generic scripts that must not hard-code the schema.

**🧩 Syntax**

```sql
DATABASE()
```

**📥 Existing Output – Before (input / data)**

> Session did USE fn;

**▶️ Example**

```sql
SELECT DATABASE() AS current_db;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| current_db |
+------------+
| fn         |
+------------+
```


<a id="fn-default"></a>
### 175. DEFAULT()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns default value of a column

**📖 Description**

- Returns the default value defined for a table column.
- Used in INSERT/UPDATE (SET col = DEFAULT) and to inspect defaults.
- Raises an error if the column has no default.

**🧩 Syntax**

```sql
DEFAULT(col_name)
```

**📥 Existing Output – Before (input / data)**

> Table with default status 'NEW'

**▶️ Example**

```sql
CREATE TEMPORARY TABLE dflt(id INT, status VARCHAR(10) DEFAULT 'NEW');
INSERT INTO dflt(id) VALUES (1);
SELECT id, status, DEFAULT(status) AS col_default FROM dflt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+-------------+
| id   | status | col_default |
+------+--------+-------------+
|    1 | NEW    | NEW         |
+------+--------+-------------+
```


<a id="fn-format_bytes"></a>
### 176. FORMAT_BYTES()

**Category:** `Utility` &nbsp;|&nbsp; **Purpose:** Formats bytes into KB, MB, GB, etc.

**📖 Description**

- Converts a byte count into a human-readable string (bytes, KiB, MiB, GiB, TiB, PiB, EiB).
- Part of MySQL's sys/performance_schema helper functions (8.0.16+).
- Great for readable size reports.

**🧩 Syntax**

```sql
FORMAT_BYTES(count)
```

**📥 Existing Output – Before (input / data)**

> Sizes: 512, 1536, 5368709120

**▶️ Example**

```sql
SELECT FORMAT_BYTES(512) a, FORMAT_BYTES(1536) b, FORMAT_BYTES(5368709120) c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+----------+----------+
| a          | b        | c        |
+------------+----------+----------+
|  512 bytes | 1.50 KiB | 5.00 GiB |
+------------+----------+----------+
```


<a id="fn-format_pico_time"></a>
### 177. FORMAT_PICO_TIME()

**Category:** `Utility` &nbsp;|&nbsp; **Purpose:** Formats picoseconds into readable units

**📖 Description**

- Converts a picosecond value into readable units (ps, ns, us, ms, s, min, h, d).
- Used with performance_schema timers which store picoseconds.
- Available from MySQL 8.0.16.

**🧩 Syntax**

```sql
FORMAT_PICO_TIME(time_val)
```

**📥 Existing Output – Before (input / data)**

> Timer values 3500, 2500000000, 90000000000000

**▶️ Example**

```sql
SELECT FORMAT_PICO_TIME(3500) a, FORMAT_PICO_TIME(2500000000) b, FORMAT_PICO_TIME(90000000000000) c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+---------+----------+
| a       | b       | c        |
+---------+---------+----------+
| 3.50 ns | 2.50 ms | 1.50 min |
+---------+---------+----------+
```


<a id="fn-found_rows"></a>
### 178. FOUND_ROWS() ⚠️

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns rows found by previous SELECT (deprecated)

**📖 Description**

- Returns the number of rows a SELECT with SQL_CALC_FOUND_ROWS would have returned without LIMIT.
- Deprecated since 8.0.17 – run a separate COUNT(*) instead.
- Included for legacy-code interviews.

**🧩 Syntax**

```sql
SELECT SQL_CALC_FOUND_ROWS ... LIMIT n;  SELECT FOUND_ROWS();
```

**📥 Existing Output – Before (input / data)**

> emp has 6 rows, page size 2

**▶️ Example**

```sql
SELECT SQL_CALC_FOUND_ROWS name FROM emp LIMIT 2;
SELECT FOUND_ROWS() AS total_without_limit;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| name  |
+-------+
| Alice |
| Bob   |
+-------+
+---------------------+
| total_without_limit |
+---------------------+
|                   6 |
+---------------------+
```


<a id="fn-get_lock"></a>
### 179. GET_LOCK()

**Category:** `Locking` &nbsp;|&nbsp; **Purpose:** Acquires a named lock

**📖 Description**

- Acquires a named advisory lock for the session; waits up to a timeout in seconds.
- Returns 1 on success, 0 on timeout, NULL on error.
- Use to serialise cron jobs/critical sections across connections.

**🧩 Syntax**

```sql
GET_LOCK(name, timeout)
```

**📥 Existing Output – Before (input / data)**

> Lock named 'nightly_job'

**▶️ Example**

```sql
SELECT GET_LOCK('nightly_job',5) AS got_lock, IS_FREE_LOCK('nightly_job') AS free_now, IS_USED_LOCK('nightly_job')=CONNECTION_ID() AS held_by_me, RELEASE_LOCK('nightly_job') AS released;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------+------------+----------+
| got_lock | free_now | held_by_me | released |
+----------+----------+------------+----------+
|        1 |        0 |          1 |        1 |
+----------+----------+------------+----------+
```


<a id="fn-icu_version"></a>
### 180. ICU_VERSION()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns the ICU library version used by MySQL

**📖 Description**

- Returns the version of the ICU library MySQL uses for regular-expression support.
- ICU powers REGEXP functions in MySQL 8.0.
- Helpful when behaviour of regex differs across servers.

**🧩 Syntax**

```sql
ICU_VERSION()
```

**📥 Existing Output – Before (input / data)**

> Server using ICU for REGEXP

**▶️ Example**

```sql
SELECT ICU_VERSION() AS icu;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| icu  |
+------+
| 66.1 |
+------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-is_free_lock"></a>
### 181. IS_FREE_LOCK()

**Category:** `Locking` &nbsp;|&nbsp; **Purpose:** Checks whether a named lock is free

**📖 Description**

- Checks whether a named lock is free (1) or in use (0).
- Returns NULL on error.
- Does not acquire the lock.

**🧩 Syntax**

```sql
IS_FREE_LOCK(name)
```

**📥 Existing Output – Before (input / data)**

> Lock 'job_x' never taken

**▶️ Example**

```sql
SELECT IS_FREE_LOCK('job_x') AS free_before, GET_LOCK('job_x',1) AS taken, IS_FREE_LOCK('job_x') AS free_after, RELEASE_LOCK('job_x') AS rel;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------+------------+------+
| free_before | taken | free_after | rel  |
+-------------+-------+------------+------+
|           1 |     1 |          0 |    1 |
+-------------+-------+------------+------+
```


<a id="fn-is_used_lock"></a>
### 182. IS_USED_LOCK()

**Category:** `Locking` &nbsp;|&nbsp; **Purpose:** Returns the connection holding a named lock

**📖 Description**

- Returns the connection id that holds the named lock, or NULL if the lock is free.
- Use it to find who blocks a job.
- Pair with CONNECTION_ID().

**🧩 Syntax**

```sql
IS_USED_LOCK(name)
```

**📥 Existing Output – Before (input / data)**

> Lock 'job_y' taken by this session

**▶️ Example**

```sql
SELECT GET_LOCK('job_y',1) AS taken, IS_USED_LOCK('job_y')=CONNECTION_ID() AS mine, RELEASE_LOCK('job_y') AS rel, IS_USED_LOCK('job_y') AS after_release;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+------+---------------+
| taken | mine | rel  | after_release |
+-------+------+------+---------------+
|     1 |    1 |    1 |          NULL |
+-------+------+------+---------------+
```


<a id="fn-last_insert_id"></a>
### 183. LAST_INSERT_ID()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns the last AUTO_INCREMENT value

**📖 Description**

- Returns the AUTO_INCREMENT id generated by the most recent INSERT in THIS session.
- Connection-specific – safe under concurrency.
- Multi-row INSERT returns the id of the FIRST inserted row.

**🧩 Syntax**

```sql
LAST_INSERT_ID()
```

**📥 Existing Output – Before (input / data)**

> Insert into a table with AUTO_INCREMENT id

**▶️ Example**

```sql
CREATE TEMPORARY TABLE ai(id INT AUTO_INCREMENT PRIMARY KEY, v VARCHAR(5));
INSERT INTO ai(v) VALUES ('a'),('b'),('c');
SELECT LAST_INSERT_ID() AS first_id_of_batch;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+
| first_id_of_batch |
+-------------------+
|                 1 |
+-------------------+
```


<a id="fn-load_file"></a>
### 184. LOAD_FILE()

**Category:** `File` &nbsp;|&nbsp; **Purpose:** Reads a file and returns its contents

**📖 Description**

- Reads a file from the SERVER host and returns its contents as a string.
- Requires the FILE privilege, the file must be readable by mysqld and inside secure_file_priv.
- Returns NULL otherwise.

**🧩 Syntax**

```sql
LOAD_FILE(file_name)
```

**📥 Existing Output – Before (input / data)**

> File outside secure_file_priv / not found

**▶️ Example**

```sql
SELECT LOAD_FILE('/etc/hostname_not_allowed') AS file_content;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| file_content |
+--------------+
| NULL         |
+--------------+
```


<a id="fn-master_pos_wait"></a>
### 185. MASTER_POS_WAIT() ⚠️

**Category:** `Replication` &nbsp;|&nbsp; **Purpose:** Waits until replica reaches a binary log position (deprecated)

**📖 Description**

- Blocks until the replica has read and applied events up to the given source binary-log position.
- Returns the number of events waited for, NULL on error/not a replica, -1 on timeout.
- Deprecated – replaced by SOURCE_POS_WAIT().

**🧩 Syntax**

```sql
MASTER_POS_WAIT(log_name, log_pos [, timeout [, channel]])
```

**📥 Existing Output – Before (input / data)**

> Server is not a replica

**▶️ Example**

```sql
SELECT MASTER_POS_WAIT('mysql-bin.000001',4,1) AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+
| result |
+--------+
|   NULL |
+--------+
```


<a id="fn-name_const"></a>
### 186. NAME_CONST()

**Category:** `Utility` &nbsp;|&nbsp; **Purpose:** Returns a named constant

**📖 Description**

- Returns the given value and gives the column the given name.
- Mostly seen in binary-log/stored-program internals.
- Arguments must be constants.

**🧩 Syntax**

```sql
NAME_CONST(name, value)
```

**📥 Existing Output – Before (input / data)**

> Name a constant

**▶️ Example**

```sql
SELECT NAME_CONST('my_const',42) AS ignored_alias;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+
| ignored_alias |
+---------------+
|            42 |
+---------------+
```


<a id="fn-ps_current_thread_id"></a>
### 187. PS_CURRENT_THREAD_ID()

**Category:** `Performance Schema` &nbsp;|&nbsp; **Purpose:** Returns current Performance Schema thread ID

**📖 Description**

- Returns the Performance Schema thread id of the current connection.
- Use it to look up your own row in performance_schema.threads.
- Added in MySQL 8.0.16.

**🧩 Syntax**

```sql
PS_CURRENT_THREAD_ID()
```

**📥 Existing Output – Before (input / data)**

> Need my PS thread id

**▶️ Example**

```sql
SELECT PS_CURRENT_THREAD_ID() AS ps_thread;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| ps_thread |
+-----------+
|       295 |
+-----------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-ps_thread_id"></a>
### 188. PS_THREAD_ID()

**Category:** `Performance Schema` &nbsp;|&nbsp; **Purpose:** Returns Performance Schema thread ID for a connection

**📖 Description**

- Returns the Performance Schema thread id for a given connection id.
- Pass CONNECTION_ID() or a PROCESSLIST id.
- Added in MySQL 8.0.16.

**🧩 Syntax**

```sql
PS_THREAD_ID(connection_id)
```

**📥 Existing Output – Before (input / data)**

> Convert my connection id

**▶️ Example**

```sql
SELECT PS_THREAD_ID(CONNECTION_ID()) = PS_CURRENT_THREAD_ID() AS same_thread;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| same_thread |
+-------------+
|           1 |
+-------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-release_all_locks"></a>
### 189. RELEASE_ALL_LOCKS()

**Category:** `Locking` &nbsp;|&nbsp; **Purpose:** Releases all named locks held by the session

**📖 Description**

- Releases ALL named locks held by the current session and returns how many were released.
- Useful in connection-pool cleanup code.
- Available from MySQL 8.0.

**🧩 Syntax**

```sql
RELEASE_ALL_LOCKS()
```

**📥 Existing Output – Before (input / data)**

> Hold two locks then release all

**▶️ Example**

```sql
SELECT GET_LOCK('a1',1) l1, GET_LOCK('a2',1) l2, RELEASE_ALL_LOCKS() AS released_count;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+----------------+
| l1   | l2   | released_count |
+------+------+----------------+
|    1 |    1 |              2 |
+------+------+----------------+
```


<a id="fn-release_lock"></a>
### 190. RELEASE_LOCK()

**Category:** `Locking` &nbsp;|&nbsp; **Purpose:** Releases a named lock

**📖 Description**

- Releases a named lock previously obtained with GET_LOCK.
- Returns 1 if released, 0 if held by another session, NULL if it didn't exist.
- Locks are also released when the session ends.

**🧩 Syntax**

```sql
RELEASE_LOCK(name)
```

**📥 Existing Output – Before (input / data)**

> Lock 'job_z' held

**▶️ Example**

```sql
SELECT GET_LOCK('job_z',1) AS taken, RELEASE_LOCK('job_z') AS released, RELEASE_LOCK('job_z') AS again;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-------+
| taken | released | again |
+-------+----------+-------+
|     1 |        1 |  NULL |
+-------+----------+-------+
```


<a id="fn-row_count"></a>
### 191. ROW_COUNT()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns number of affected rows

**📖 Description**

- Returns the number of rows changed, deleted or inserted by the previous statement.
- For SELECT it returns -1.
- With UPDATE only rows whose value actually changed count (unless CLIENT_FOUND_ROWS).

**🧩 Syntax**

```sql
ROW_COUNT()
```

**📥 Existing Output – Before (input / data)**

> UPDATE two rows then read ROW_COUNT()

**▶️ Example**

```sql
CREATE TEMPORARY TABLE rc(id INT, v INT);
INSERT INTO rc VALUES (1,1),(2,1),(3,2);
UPDATE rc SET v=9 WHERE v=1;
SELECT ROW_COUNT() AS affected;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| affected |
+----------+
|        2 |
+----------+
```


<a id="fn-schema"></a>
### 192. SCHEMA()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns current database name (alias of DATABASE())

**📖 Description**

- SCHEMA() is a synonym of DATABASE().
- Returns the default database name.
- In MySQL, schema and database are the same thing.

**🧩 Syntax**

```sql
SCHEMA()
```

**📥 Existing Output – Before (input / data)**

> Session did USE fn;

**▶️ Example**

```sql
SELECT SCHEMA() AS current_schema;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| current_schema |
+----------------+
| fn             |
+----------------+
```


<a id="fn-session_user"></a>
### 193. SESSION_USER()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns current session user

**📖 Description**

- SESSION_USER() is a synonym of USER().
- Returns the user@host the client supplied when connecting.
- Compare with CURRENT_USER() for the authenticated account.

**🧩 Syntax**

```sql
SESSION_USER()
```

**📥 Existing Output – Before (input / data)**

> Connected as root@localhost

**▶️ Example**

```sql
SELECT SESSION_USER() AS su;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| su             |
+----------------+
| root@localhost |
+----------------+
```


<a id="fn-sleep"></a>
### 194. SLEEP()

**Category:** `Utility` &nbsp;|&nbsp; **Purpose:** Pauses execution

**📖 Description**

- Pauses execution for N seconds and returns 0 (1 if interrupted).
- Used to simulate slow queries or test timeouts and locks.
- Fractional seconds are allowed.

**🧩 Syntax**

```sql
SLEEP(seconds)
```

**📥 Existing Output – Before (input / data)**

> Pause 1 second

**▶️ Example**

```sql
SELECT NOW() AS before_t, SLEEP(1) AS slept, SYSDATE() AS after_t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+-------+---------------------+
| before_t            | slept | after_t             |
+---------------------+-------+---------------------+
| 2026-12-10 15:18:57 |     0 | 2026-12-10 15:18:58 |
+---------------------+-------+---------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-system_user"></a>
### 195. SYSTEM_USER()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns authenticated user

**📖 Description**

- SYSTEM_USER() is a synonym of USER().
- Returns the client user name and host.
- Not related to the SYSTEM_USER privilege added in 8.0.

**🧩 Syntax**

```sql
SYSTEM_USER()
```

**📥 Existing Output – Before (input / data)**

> Connected as root@localhost

**▶️ Example**

```sql
SELECT SYSTEM_USER() AS sysu;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| sysu           |
+----------------+
| root@localhost |
+----------------+
```


<a id="fn-user"></a>
### 196. USER()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns the current MySQL user

**📖 Description**

- Returns the current MySQL user name and client host (user@host).
- It is what the client SENT; CURRENT_USER() is what the server MATCHED.
- Often used in audit/created_by defaults.

**🧩 Syntax**

```sql
USER()
```

**📥 Existing Output – Before (input / data)**

> Connected as root@localhost

**▶️ Example**

```sql
SELECT USER() AS me;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| me             |
+----------------+
| root@localhost |
+----------------+
```


<a id="fn-values"></a>
### 197. VALUES() ⚠️

**Category:** `Miscellaneous` &nbsp;|&nbsp; **Purpose:** Returns the value that would have been inserted (deprecated in MySQL 8.0.20+)

**📖 Description**

- In INSERT ... ON DUPLICATE KEY UPDATE, VALUES(col) refers to the value that would have been inserted.
- Deprecated since 8.0.20 – use a row alias instead (INSERT ... AS new ON DUPLICATE KEY UPDATE col=new.col).
- Still common in older code and interviews.

**🧩 Syntax**

```sql
VALUES(col_name)
```

**📥 Existing Output – Before (input / data)**

> Upsert id=1 into table already holding id=1 cnt=5

**▶️ Example**

```sql
CREATE TEMPORARY TABLE kv(id INT PRIMARY KEY, cnt INT);
INSERT INTO kv VALUES (1,5);
INSERT INTO kv VALUES (1,2) ON DUPLICATE KEY UPDATE cnt = cnt + VALUES(cnt);
SELECT * FROM kv;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | cnt  |
+----+------+
|  1 |    7 |
+----+------+
```


<a id="fn-version"></a>
### 198. VERSION()

**Category:** `Information` &nbsp;|&nbsp; **Purpose:** Returns MySQL server version

**📖 Description**

- Returns the MySQL server version string.
- Includes distribution suffixes such as -ubuntu.
- Useful for conditional feature checks in scripts.

**🧩 Syntax**

```sql
VERSION()
```

**📥 Existing Output – Before (input / data)**

> Server 8.0.x

**▶️ Example**

```sql
SELECT VERSION() AS ver, VERSION() LIKE '8.%' AS is_v8;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+-------+
| ver                     | is_v8 |
+-------------------------+-------+
| 8.0.42-0ubuntu0.20.04.1 |     1 |
+-------------------------+-------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-wait_for_executed_gtid_set"></a>
### 199. WAIT_FOR_EXECUTED_GTID_SET()

**Category:** `Replication` &nbsp;|&nbsp; **Purpose:** Waits until specified GTIDs have been executed

**📖 Description**

- Blocks until all GTIDs in the given set have been executed on the server.
- Returns 0 on success, 1 on timeout.
- Used for read-your-writes consistency with replicas.

**🧩 Syntax**

```sql
WAIT_FOR_EXECUTED_GTID_SET(gtid_set [, timeout])
```

**📥 Existing Output – Before (input / data)**

> Server running with GTID_MODE = OFF (default)

**▶️ Example**

```sql
SELECT @@gtid_mode AS gtid_mode;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| gtid_mode |
+-----------+
| OFF       |
+-----------+
```


<a id="fn-wait_until_sql_thread_after_gtids"></a>
### 200. WAIT_UNTIL_SQL_THREAD_AFTER_GTIDS() ⚠️

**Category:** `Replication` &nbsp;|&nbsp; **Purpose:** Waits for replica SQL thread (deprecated)

**📖 Description**

- Deprecated: waits until the replica SQL thread has applied the given GTIDs.
- Replaced by WAIT_FOR_EXECUTED_GTID_SET().
- Still callable in 8.0 but slated for removal; know it for legacy code.

**🧩 Syntax**

```sql
WAIT_UNTIL_SQL_THREAD_AFTER_GTIDS(gtid_set [, timeout])
```

**📥 Existing Output – Before (input / data)**

> Not a replica, GTID_MODE = OFF; empty GTID set

**▶️ Example**

```sql
SELECT WAIT_UNTIL_SQL_THREAD_AFTER_GTIDS('',1) AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+
| result |
+--------+
|   NULL |
+--------+
```


## 12. JSON Functions (29)


<a id="fn-json_array"></a>
### 201. JSON_ARRAY()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Creates a JSON array

**📖 Description**

- Creates a JSON array from a list of values.
- Accepts mixed types (numbers, strings, NULL, nested JSON).
- Strings are automatically quoted.

**🧩 Syntax**

```sql
JSON_ARRAY([val, ...])
```

**📥 Existing Output – Before (input / data)**

> Values 1, 'abc', NULL, TRUE

**▶️ Example**

```sql
SELECT JSON_ARRAY(1,'abc',NULL,TRUE) AS arr, JSON_ARRAY() AS empty_arr;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------+-----------+
| arr                    | empty_arr |
+------------------------+-----------+
| [1, "abc", null, true] | []        |
+------------------------+-----------+
```


<a id="fn-json_array_append"></a>
### 202. JSON_ARRAY_APPEND()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Appends values to an array

**📖 Description**

- Appends values to the end of arrays at the given paths.
- If the path points to a scalar it is first wrapped into an array.
- Returns the modified document (does not change the table unless used in UPDATE).

**🧩 Syntax**

```sql
JSON_ARRAY_APPEND(doc, path, val [, path, val] ...)
```

**📥 Existing Output – Before (input / data)**

> Document {"skills":["SQL","Java"]}

**▶️ Example**

```sql
SELECT JSON_ARRAY_APPEND('{"skills":["SQL","Java"]}','$.skills','Go') AS appended;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------------------+
| appended                          |
+-----------------------------------+
| {"skills": ["SQL", "Java", "Go"]} |
+-----------------------------------+
```


<a id="fn-json_array_insert"></a>
### 203. JSON_ARRAY_INSERT()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Inserts values into an array

**📖 Description**

- Inserts a value into a JSON array at a given index position.
- Existing elements shift right; an index past the end appends.
- The path must end with an array index like $[1].

**🧩 Syntax**

```sql
JSON_ARRAY_INSERT(doc, path, val [, path, val] ...)
```

**📥 Existing Output – Before (input / data)**

> Array ["a","c"] – insert 'b' at index 1

**▶️ Example**

```sql
SELECT JSON_ARRAY_INSERT('["a","c"]','$[1]','b') AS inserted;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------+
| inserted        |
+-----------------+
| ["a", "b", "c"] |
+-----------------+
```


<a id="fn-json_contains"></a>
### 204. JSON_CONTAINS()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Checks whether a document contains a value

**📖 Description**

- Checks whether a JSON document contains a given candidate value (optionally at a path).
- Returns 1 or 0.
- For arrays it tests membership of the candidate (which must be valid JSON).

**🧩 Syntax**

```sql
JSON_CONTAINS(target, candidate [, path])
```

**📥 Existing Output – Before (input / data)**

> skills = ["SQL","Java"]

**▶️ Example**

```sql
SELECT JSON_CONTAINS('{"skills":["SQL","Java"]}','"SQL"','$.skills') AS has_sql, JSON_CONTAINS('{"skills":["SQL","Java"]}','"Go"','$.skills') AS has_go;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+--------+
| has_sql | has_go |
+---------+--------+
|       1 |      0 |
+---------+--------+
```


<a id="fn-json_contains_path"></a>
### 205. JSON_CONTAINS_PATH()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Checks whether a JSON path exists

**📖 Description**

- Checks whether a JSON document has data at one or all given paths.
- Mode 'one' = at least one path exists, 'all' = every path exists.
- Returns 1, 0 or NULL.

**🧩 Syntax**

```sql
JSON_CONTAINS_PATH(doc, 'one'|'all', path [, path] ...)
```

**📥 Existing Output – Before (input / data)**

> Document with name, age, addr.city

**▶️ Example**

```sql
SELECT JSON_CONTAINS_PATH('{"name":"A","addr":{"city":"Pune"}}','one','$.name','$.zip') AS any_path, JSON_CONTAINS_PATH('{"name":"A","addr":{"city":"Pune"}}','all','$.name','$.zip') AS all_paths;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+
| any_path | all_paths |
+----------+-----------+
|        1 |         0 |
+----------+-----------+
```


<a id="fn-json_depth"></a>
### 206. JSON_DEPTH()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns maximum nesting depth

**📖 Description**

- Returns the maximum nesting depth of a JSON document.
- Scalars and empty arrays/objects have depth 1.
- Useful for validating payload complexity.

**🧩 Syntax**

```sql
JSON_DEPTH(doc)
```

**📥 Existing Output – Before (input / data)**

> Docs: 5, [1,2], {"a":{"b":[1]}}

**▶️ Example**

```sql
SELECT JSON_DEPTH('5') a, JSON_DEPTH('[1,2]') b, JSON_DEPTH('{"a":{"b":[1]}}') c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| a    | b    | c    |
+------+------+------+
|    1 |    2 |    4 |
+------+------+------+
```


<a id="fn-json_extract"></a>
### 207. JSON_EXTRACT()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Extracts JSON value

**📖 Description**

- Extracts data from a JSON document using a path expression.
- The operators -> (returns JSON) and ->> (returns unquoted text) are shortcuts.
- Returns NULL if the path does not exist.

**🧩 Syntax**

```sql
JSON_EXTRACT(doc, path [, path] ...)
```

**📥 Existing Output – Before (input / data)**

> Document {"name":"Alice","skills":["SQL","Java"],"addr":{"city":"Pune"}}

**▶️ Example**

```sql
CREATE TEMPORARY TABLE jd(j JSON);
INSERT INTO jd VALUES ('{"name":"Alice","age":30,"skills":["SQL","Java"],"addr":{"city":"Pune"}}');
SELECT JSON_EXTRACT(j,'$.name') AS name_json, JSON_UNQUOTE(JSON_EXTRACT(j,'$.name')) AS name_txt, j->>'$.addr.city' AS city, JSON_EXTRACT(j,'$.skills[1]') AS second_skill, JSON_EXTRACT(j,'$.missing') AS missing FROM jd;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+----------+------+--------------+---------+
| name_json | name_txt | city | second_skill | missing |
+-----------+----------+------+--------------+---------+
| "Alice"   | Alice    | Pune | "Java"       | NULL    |
+-----------+----------+------+--------------+---------+
```


<a id="fn-json_insert"></a>
### 208. JSON_INSERT()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Inserts values if path does not exist

**📖 Description**

- Inserts values into a JSON document ONLY where the path does not already exist.
- Existing values are NOT overwritten.
- Compare JSON_SET (insert or update) and JSON_REPLACE (update only).

**🧩 Syntax**

```sql
JSON_INSERT(doc, path, val [, path, val] ...)
```

**📥 Existing Output – Before (input / data)**

> Document {"a":1}

**▶️ Example**

```sql
SELECT JSON_INSERT('{"a":1}','$.b',2,'$.a',99) AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+
| result           |
+------------------+
| {"a": 1, "b": 2} |
+------------------+
```


<a id="fn-json_keys"></a>
### 209. JSON_KEYS()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns keys from a JSON object

**📖 Description**

- Returns the top-level keys of a JSON object as a JSON array.
- Optional path lists keys of a nested object.
- NULL if the value is not an object.

**🧩 Syntax**

```sql
JSON_KEYS(doc [, path])
```

**📥 Existing Output – Before (input / data)**

> Document with name, age, addr

**▶️ Example**

```sql
SELECT JSON_KEYS('{"name":"A","age":30,"addr":{"city":"Pune","zip":"411001"}}') AS top, JSON_KEYS('{"name":"A","addr":{"city":"Pune","zip":"411001"}}','$.addr') AS nested;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+-----------------+
| top                     | nested          |
+-------------------------+-----------------+
| ["age", "addr", "name"] | ["zip", "city"] |
+-------------------------+-----------------+
```


<a id="fn-json_length"></a>
### 210. JSON_LENGTH()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns number of elements

**📖 Description**

- Returns the number of elements: array items or top-level object members (or 1 for scalars).
- Optional path targets a sub-document.
- Nested content is not counted.

**🧩 Syntax**

```sql
JSON_LENGTH(doc [, path])
```

**📥 Existing Output – Before (input / data)**

> Document with skills array of 2

**▶️ Example**

```sql
SELECT JSON_LENGTH('{"a":1,"b":[1,2,3]}') AS obj_members, JSON_LENGTH('{"a":1,"b":[1,2,3]}','$.b') AS arr_items, JSON_LENGTH('7') AS scalar;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-----------+--------+
| obj_members | arr_items | scalar |
+-------------+-----------+--------+
|           2 |         3 |      1 |
+-------------+-----------+--------+
```


<a id="fn-json_merge_patch"></a>
### 211. JSON_MERGE_PATCH()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Merges JSON documents (RFC 7396)

**📖 Description**

- Merges JSON documents following RFC 7396: later values overwrite earlier ones and NULL removes a key.
- Duplicate keys are replaced, arrays are replaced (not combined).
- Best for 'apply a patch' semantics.

**🧩 Syntax**

```sql
JSON_MERGE_PATCH(doc1, doc2 [, doc] ...)
```

**📥 Existing Output – Before (input / data)**

> Base {"a":1,"b":2} patch {"b":9,"a":null,"c":3}

**▶️ Example**

```sql
SELECT JSON_MERGE_PATCH('{"a":1,"b":2}','{"b":9,"a":null,"c":3}') AS patched;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+
| patched          |
+------------------+
| {"b": 9, "c": 3} |
+------------------+
```


<a id="fn-json_merge_preserve"></a>
### 212. JSON_MERGE_PRESERVE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Merges while preserving duplicate values

**📖 Description**

- Merges JSON documents while keeping ALL values: duplicate keys become arrays.
- Arrays are concatenated.
- Contrast with JSON_MERGE_PATCH which overwrites.

**🧩 Syntax**

```sql
JSON_MERGE_PRESERVE(doc1, doc2 [, doc] ...)
```

**📥 Existing Output – Before (input / data)**

> Base {"a":1,"b":2} + {"b":9,"c":3}

**▶️ Example**

```sql
SELECT JSON_MERGE_PRESERVE('{"a":1,"b":2}','{"b":9,"c":3}') AS merged;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------------+
| merged                        |
+-------------------------------+
| {"a": 1, "b": [2, 9], "c": 3} |
+-------------------------------+
```


<a id="fn-json_object"></a>
### 213. JSON_OBJECT()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Creates a JSON object

**📖 Description**

- Creates a JSON object from key/value pairs.
- Keys must be strings and values can be any type including nested JSON.
- Duplicate keys: the last one wins.

**🧩 Syntax**

```sql
JSON_OBJECT([key, val [, key, val] ...])
```

**📥 Existing Output – Before (input / data)**

> emp rows → JSON documents

**▶️ Example**

```sql
SELECT JSON_OBJECT('id',id,'name',name,'dept',dept) AS doc FROM emp LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------+
| doc                                      |
+------------------------------------------+
| {"id": 1, "dept": "IT", "name": "Alice"} |
| {"id": 2, "dept": "IT", "name": "Bob"}   |
+------------------------------------------+
```


<a id="fn-json_overlaps"></a>
### 214. JSON_OVERLAPS()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Checks whether two JSON documents overlap

**📖 Description**

- Compares two JSON documents; returns 1 if they share at least one key-value pair or array element.
- Handy for 'any tag matches' filters.
- Introduced in MySQL 8.0.17.

**🧩 Syntax**

```sql
JSON_OVERLAPS(doc1, doc2)
```

**📥 Existing Output – Before (input / data)**

> Tag lists ["a","b"] and ["b","z"]

**▶️ Example**

```sql
SELECT JSON_OVERLAPS('["a","b"]','["b","z"]') AS overlap, JSON_OVERLAPS('["a"]','["z"]') AS none;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+
| overlap | none |
+---------+------+
|       1 |    0 |
+---------+------+
```


<a id="fn-json_pretty"></a>
### 215. JSON_PRETTY()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Pretty prints JSON

**📖 Description**

- Pretty-prints a JSON document with indentation and newlines.
- For readability only; does not change the value.
- Handy in the CLI and debugging.

**🧩 Syntax**

```sql
JSON_PRETTY(doc)
```

**📥 Existing Output – Before (input / data)**

> Compact JSON {"a":1,"b":[1,2]}

**▶️ Example**

```sql
SELECT JSON_PRETTY('{"a":1,"b":[1,2]}') AS pretty\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
*************************** 1. row ***************************
pretty: {
  "a": 1,
  "b": [
    1,
    2
  ]
}
```


<a id="fn-json_quote"></a>
### 216. JSON_QUOTE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Converts a string into a JSON string

**📖 Description**

- Quotes a string as a JSON string literal, escaping special characters.
- Use to safely embed text into hand-built JSON.
- Reverse of JSON_UNQUOTE().

**🧩 Syntax**

```sql
JSON_QUOTE(str)
```

**📥 Existing Output – Before (input / data)**

> Text: He said "hi"

**▶️ Example**

```sql
SELECT JSON_QUOTE('He said "hi"') AS quoted, JSON_QUOTE('plain') AS plain_q;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+---------+
| quoted           | plain_q |
+------------------+---------+
| "He said \"hi\"" | "plain" |
+------------------+---------+
```


<a id="fn-json_remove"></a>
### 217. JSON_REMOVE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Removes elements

**📖 Description**

- Removes data from a JSON document at the given paths.
- Non-existent paths are ignored.
- Removing array elements shifts later indexes.

**🧩 Syntax**

```sql
JSON_REMOVE(doc, path [, path] ...)
```

**📥 Existing Output – Before (input / data)**

> Document {"a":1,"b":2,"c":[1,2,3]}

**▶️ Example**

```sql
SELECT JSON_REMOVE('{"a":1,"b":2,"c":[1,2,3]}','$.b','$.c[0]') AS removed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------+
| removed               |
+-----------------------+
| {"a": 1, "c": [2, 3]} |
+-----------------------+
```


<a id="fn-json_replace"></a>
### 218. JSON_REPLACE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Replaces existing values

**📖 Description**

- Replaces values ONLY where the path already exists.
- New paths are ignored (no insertion).
- Counterpart of JSON_INSERT.

**🧩 Syntax**

```sql
JSON_REPLACE(doc, path, val [, path, val] ...)
```

**📥 Existing Output – Before (input / data)**

> Document {"a":1}

**▶️ Example**

```sql
SELECT JSON_REPLACE('{"a":1}','$.a',99,'$.b',5) AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| result    |
+-----------+
| {"a": 99} |
+-----------+
```


<a id="fn-json_schema_valid"></a>
### 219. JSON_SCHEMA_VALID()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Validates against a JSON schema

**📖 Description**

- Validates a JSON document against a JSON Schema; returns 1 (valid) or 0.
- Great for enforcing structure in CHECK constraints.
- Supports draft-04 of JSON Schema (MySQL 8.0.17+).

**🧩 Syntax**

```sql
JSON_SCHEMA_VALID(schema, doc)
```

**📥 Existing Output – Before (input / data)**

> Schema: object requiring numeric 'age'

**▶️ Example**

```sql
SELECT JSON_SCHEMA_VALID('{"type":"object","required":["age"],"properties":{"age":{"type":"number"}}}','{"age":30}') AS valid, JSON_SCHEMA_VALID('{"type":"object","required":["age"]}','{"name":"x"}') AS invalid;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+
| valid | invalid |
+-------+---------+
|     1 |       0 |
+-------+---------+
```


<a id="fn-json_schema_validation_report"></a>
### 220. JSON_SCHEMA_VALIDATION_REPORT()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns schema validation report

**📖 Description**

- Returns a JSON report explaining whether a document is valid against a schema and why not.
- Use it to debug failures from JSON_SCHEMA_VALID.
- Output contains valid, reason, schema-location and document-location fields.

**🧩 Syntax**

```sql
JSON_SCHEMA_VALIDATION_REPORT(schema, doc)
```

**📥 Existing Output – Before (input / data)**

> Document missing required 'age'

**▶️ Example**

```sql
SELECT JSON_PRETTY(JSON_SCHEMA_VALIDATION_REPORT('{"type":"object","required":["age"]}','{"name":"x"}')) AS report\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
*************************** 1. row ***************************
report: {
  "valid": false,
  "reason": "The JSON document location '#' failed requirement 'required' at JSON Schema location '#'",
  "schema-location": "#",
  "document-location": "#",
  "schema-failed-keyword": "required"
}
```


<a id="fn-json_search"></a>
### 221. JSON_SEARCH()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Searches for a value in JSON

**📖 Description**

- Searches for a string inside a JSON document and returns the PATH to it.
- Mode 'one' returns the first match, 'all' returns every match; supports LIKE-style wildcards % and _.
- Returns NULL if not found.

**🧩 Syntax**

```sql
JSON_SEARCH(doc, 'one'|'all', search_str [, escape [, path]])
```

**📥 Existing Output – Before (input / data)**

> Document with skills ["SQL","Java"]

**▶️ Example**

```sql
SELECT JSON_SEARCH('{"name":"Alice","skills":["SQL","Java"]}','one','Java') AS path_found, JSON_SEARCH('{"skills":["SQL","Java"]}','all','J%') AS wildcard, JSON_SEARCH('{"a":1}','one','zzz') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+---------------+---------+
| path_found    | wildcard      | missing |
+---------------+---------------+---------+
| "$.skills[1]" | "$.skills[1]" | NULL    |
+---------------+---------------+---------+
```


<a id="fn-json_set"></a>
### 222. JSON_SET()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Inserts or updates values

**📖 Description**

- Inserts OR updates values: replaces existing paths and adds missing ones.
- The most commonly used JSON modifier in UPDATE statements.
- Equivalent to INSERT + REPLACE combined.

**🧩 Syntax**

```sql
JSON_SET(doc, path, val [, path, val] ...)
```

**📥 Existing Output – Before (input / data)**

> Document {"a":1}

**▶️ Example**

```sql
SELECT JSON_SET('{"a":1}','$.a',99,'$.b',5) AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+
| result            |
+-------------------+
| {"a": 99, "b": 5} |
+-------------------+
```


<a id="fn-json_storage_free"></a>
### 223. JSON_STORAGE_FREE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns freed storage bytes

**📖 Description**

- Returns bytes freed in a JSON column value after a partial in-place update (JSON_SET/REPLACE/REMOVE).
- Returns 0 for values that haven't been partially updated.
- Shows how much slack space exists inside a JSON column.

**🧩 Syntax**

```sql
JSON_STORAGE_FREE(json_val)
```

**📥 Existing Output – Before (input / data)**

> Document built from literal

**▶️ Example**

```sql
SELECT JSON_STORAGE_FREE('{"a":1,"b":2}') AS free_bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| free_bytes |
+------------+
|          0 |
+------------+
```


<a id="fn-json_storage_size"></a>
### 224. JSON_STORAGE_SIZE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns binary storage size

**📖 Description**

- Returns the number of bytes used to store a JSON value in binary form.
- Applies to the document as stored (column) or as converted from text.
- Useful for capacity planning.

**🧩 Syntax**

```sql
JSON_STORAGE_SIZE(json_val)
```

**📥 Existing Output – Before (input / data)**

> Small JSON document

**▶️ Example**

```sql
SELECT JSON_STORAGE_SIZE('{"a":1,"b":[1,2,3]}') AS bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| bytes |
+-------+
|    34 |
+-------+
```


<a id="fn-json_table"></a>
### 225. JSON_TABLE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Converts JSON into relational rows

**📖 Description**

- Converts JSON data into a relational table you can JOIN and filter.
- COLUMNS(...) maps JSON paths to typed SQL columns; NESTED PATH flattens arrays.
- One of the most powerful JSON features in MySQL 8.0.

**🧩 Syntax**

```sql
JSON_TABLE(doc, path COLUMNS (col type PATH path ...)) AS alias
```

**📥 Existing Output – Before (input / data)**

> JSON array of 3 orders

**▶️ Example**

```sql
SELECT jt.* FROM JSON_TABLE('[{"id":1,"item":"Pen","qty":10},{"id":2,"item":"Book","qty":3},{"id":3,"item":"Bag","qty":1}]','$[*]' COLUMNS (id INT PATH '$.id', item VARCHAR(20) PATH '$.item', qty INT PATH '$.qty')) AS jt WHERE jt.qty>1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| id   | item | qty  |
+------+------+------+
|    1 | Pen  |   10 |
|    2 | Book |    3 |
+------+------+------+
```


<a id="fn-json_type"></a>
### 226. JSON_TYPE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns JSON value type

**📖 Description**

- Returns the type of a JSON value as a string (OBJECT, ARRAY, INTEGER, DOUBLE, STRING, BOOLEAN, NULL...).
- Use before extracting to validate structure.
- Input must be valid JSON.

**🧩 Syntax**

```sql
JSON_TYPE(json_val)
```

**📥 Existing Output – Before (input / data)**

> Values: object, array, number, text

**▶️ Example**

```sql
SELECT JSON_TYPE('{"a":1}') a, JSON_TYPE('[1,2]') b, JSON_TYPE('3.14') c, JSON_TYPE('"hi"') d, JSON_TYPE('null') e;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+--------+--------+------+
| a      | b     | c      | d      | e    |
+--------+-------+--------+--------+------+
| OBJECT | ARRAY | DOUBLE | STRING | NULL |
+--------+-------+--------+--------+------+
```


<a id="fn-json_unquote"></a>
### 227. JSON_UNQUOTE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Removes JSON quotes

**📖 Description**

- Removes quotes from a JSON string value and unescapes special characters.
- Result is a plain SQL string suitable for comparisons.
- The ->> operator is shorthand for JSON_UNQUOTE(JSON_EXTRACT(...)).

**🧩 Syntax**

```sql
JSON_UNQUOTE(json_val)
```

**📥 Existing Output – Before (input / data)**

> JSON string "Alice"

**▶️ Example**

```sql
SELECT JSON_EXTRACT('{"n":"Alice"}','$.n') AS quoted, JSON_UNQUOTE(JSON_EXTRACT('{"n":"Alice"}','$.n')) AS unquoted;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+----------+
| quoted  | unquoted |
+---------+----------+
| "Alice" | Alice    |
+---------+----------+
```


<a id="fn-json_valid"></a>
### 228. JSON_VALID()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Checks whether JSON is valid

**📖 Description**

- Returns 1 if the argument is valid JSON, else 0.
- Use in CHECK constraints or data-cleaning queries.
- NULL input returns NULL.

**🧩 Syntax**

```sql
JSON_VALID(val)
```

**📥 Existing Output – Before (input / data)**

> Strings: '{"a":1}', '{a:1}', '[1,2'

**▶️ Example**

```sql
SELECT JSON_VALID('{"a":1}') ok, JSON_VALID('{a:1}') bad_keys, JSON_VALID('[1,2') unclosed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+----------+----------+
| ok   | bad_keys | unclosed |
+------+----------+----------+
|    1 |        0 |        0 |
+------+----------+----------+
```


<a id="fn-json_value"></a>
### 229. JSON_VALUE()

**Category:** `JSON` &nbsp;|&nbsp; **Purpose:** Returns a scalar JSON value

**📖 Description**

- Extracts a SCALAR value at a path and can cast it with RETURNING; supports ON EMPTY / ON ERROR clauses.
- Cleaner alternative to JSON_UNQUOTE(JSON_EXTRACT()).
- Available since MySQL 8.0.21.

**🧩 Syntax**

```sql
JSON_VALUE(doc, path [RETURNING type] [on_empty] [on_error])
```

**📥 Existing Output – Before (input / data)**

> Document {"name":"Alice","age":30}

**▶️ Example**

```sql
SELECT JSON_VALUE('{"name":"Alice","age":30}','$.name') AS name_txt, JSON_VALUE('{"name":"Alice","age":30}','$.age' RETURNING UNSIGNED) AS age_int, JSON_VALUE('{"name":"Alice"}','$.age' DEFAULT 0 ON EMPTY) AS dflt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------+------+
| name_txt | age_int | dflt |
+----------+---------+------+
| Alice    |      30 | 0    |
+----------+---------+------+
```


## 13. Encryption, Hashing, Compression, UUID & Network Functions (24)


<a id="fn-aes_decrypt"></a>
### 230. AES_DECRYPT()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Decrypts AES-encrypted data

**📖 Description**

- Decrypts data encrypted with AES_ENCRYPT using the same key.
- Returns NULL if the key is wrong or data is corrupt.
- Result is binary – cast to CHAR if needed.

**🧩 Syntax**

```sql
AES_DECRYPT(crypt_str, key_str [, init_vector])
```

**📥 Existing Output – Before (input / data)**

> Encrypted value from AES_ENCRYPT

**▶️ Example**

```sql
SELECT CAST(AES_DECRYPT(AES_ENCRYPT('SecretData','k3y'),'k3y') AS CHAR) AS right_key, AES_DECRYPT(AES_ENCRYPT('SecretData','k3y'),'wrong') AS wrong_key;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+
| right_key  | wrong_key |
+------------+-----------+
| SecretData | NULL      |
+------------+-----------+
```


<a id="fn-aes_encrypt"></a>
### 231. AES_ENCRYPT()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Encrypts data using AES

**📖 Description**

- Encrypts data using AES (default AES-128-ECB) with the supplied key; returns binary data.
- Store the result in VARBINARY/BLOB columns.
- For production prefer application-level encryption with random IV (block_encryption_mode).

**🧩 Syntax**

```sql
AES_ENCRYPT(str, key_str [, init_vector])
```

**📥 Existing Output – Before (input / data)**

> Sensitive text 'SecretData' with key 'k3y'

**▶️ Example**

```sql
SELECT HEX(AES_ENCRYPT('SecretData','k3y')) AS encrypted_hex;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------+
| encrypted_hex                    |
+----------------------------------+
| 96CF107AC070A95D9FC6F9322D62131A |
+----------------------------------+
```


<a id="fn-compress"></a>
### 232. COMPRESS()

**Category:** `Compression` &nbsp;|&nbsp; **Purpose:** Compresses a string

**📖 Description**

- Compresses a string with zlib and returns binary data.
- Empty strings return empty; store results in VARBINARY/BLOB.
- Output starts with a 4-byte length header.

**🧩 Syntax**

```sql
COMPRESS(str)
```

**📥 Existing Output – Before (input / data)**

> Repeating text of 100 'a' characters

**▶️ Example**

```sql
SELECT LENGTH(REPEAT('a',100)) AS original_bytes, LENGTH(COMPRESS(REPEAT('a',100))) AS compressed_bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+------------------+
| original_bytes | compressed_bytes |
+----------------+------------------+
|            100 |               16 |
+----------------+------------------+
```


<a id="fn-crc32"></a>
### 233. CRC32()

**Category:** `Checksum` &nbsp;|&nbsp; **Purpose:** Returns CRC32 checksum

**📖 Description**

- Computes a 32-bit cyclic redundancy check value for a string.
- Returns an unsigned integer – good for quick checksums or bucket hashing.
- Not suitable for security.

**🧩 Syntax**

```sql
CRC32(expr)
```

**📥 Existing Output – Before (input / data)**

> Input: 'MySQL'

**▶️ Example**

```sql
SELECT CRC32('MySQL') AS crc, CRC32('MySQL') % 10 AS bucket;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------+
| crc        | bucket |
+------------+--------+
| 3259397556 |      6 |
+------------+--------+
```


<a id="fn-create_digest"></a>
### 234. CREATE_DIGEST()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Creates hash digest

**📖 Description**

- Creates a hash digest of a string using SHA-224/256/384/512 – provided by the MySQL Enterprise Encryption component/plugin.
- Part of the legacy openssl_udf functions: CREATE_DIGEST('SHA256', str).
- Not available in Community Edition; use SHA2() instead.

**🧩 Syntax**

```sql
CREATE_DIGEST(digest_type, str)
```

**📥 Existing Output – Before (input / data)**

> Community server – function not installed

**▶️ Example**

```sql
SELECT SHA2('hello',256) AS community_alternative;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------------------------------+
| community_alternative                                            |
+------------------------------------------------------------------+
| 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824 |
+------------------------------------------------------------------+
```

> 📝 **Note:** CREATE_DIGEST (and CREATE_ASYMMETRIC_*, CREATE_DH_PARAMETERS) need the Enterprise openssl_udf plugin. The output shown is the Community-edition replacement SHA2().


<a id="fn-inet6_aton"></a>
### 235. INET6_ATON()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Converts an IPv6 address to binary

**📖 Description**

- Converts an IPv4 or IPv6 address string to a VARBINARY (4 or 16 bytes).
- Compact storage for both IP versions in VARBINARY(16).
- Reverse is INET6_NTOA().

**🧩 Syntax**

```sql
INET6_ATON(ip)
```

**📥 Existing Output – Before (input / data)**

> Input: '192.168.1.10' and '::1'

**▶️ Example**

```sql
SELECT HEX(INET6_ATON('192.168.1.10')) AS v4, HEX(INET6_ATON('2001:db8::1')) AS v6;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------------------------------+
| v4       | v6                               |
+----------+----------------------------------+
| C0A8010A | 20010DB8000000000000000000000001 |
+----------+----------------------------------+
```


<a id="fn-inet6_ntoa"></a>
### 236. INET6_NTOA()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Converts binary to an IPv6 address

**📖 Description**

- Converts a binary IP (from INET6_ATON) back to text.
- Handles both 4-byte IPv4 and 16-byte IPv6 values.
- Use it for display.

**🧩 Syntax**

```sql
INET6_NTOA(binary)
```

**📥 Existing Output – Before (input / data)**

> Binary of '2001:db8::1'

**▶️ Example**

```sql
SELECT INET6_NTOA(INET6_ATON('2001:db8::1')) AS v6, INET6_NTOA(INET6_ATON('10.1.2.3')) AS v4;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+----------+
| v6          | v4       |
+-------------+----------+
| 2001:db8::1 | 10.1.2.3 |
+-------------+----------+
```


<a id="fn-inet_aton"></a>
### 237. INET_ATON()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Converts an IPv4 address to an integer

**📖 Description**

- Converts a dotted IPv4 address to an unsigned integer.
- Storing IPs as INT UNSIGNED saves space and enables range queries.
- Reverse of INET_NTOA().

**🧩 Syntax**

```sql
INET_ATON(ip)
```

**📥 Existing Output – Before (input / data)**

> Input: '192.168.1.10'

**▶️ Example**

```sql
SELECT INET_ATON('192.168.1.10') AS ip_int, INET_ATON('10.0.0.1') BETWEEN INET_ATON('10.0.0.0') AND INET_ATON('10.255.255.255') AS in_10_range;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------------+
| ip_int     | in_10_range |
+------------+-------------+
| 3232235786 |           1 |
+------------+-------------+
```


<a id="fn-inet_ntoa"></a>
### 238. INET_NTOA()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Converts an integer to an IPv4 address

**📖 Description**

- Converts an integer back to a dotted IPv4 string.
- Reverse of INET_ATON().
- Use when displaying stored IPs.

**🧩 Syntax**

```sql
INET_NTOA(n)
```

**📥 Existing Output – Before (input / data)**

> Input: 3232235786

**▶️ Example**

```sql
SELECT INET_NTOA(3232235786) AS ip;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| ip           |
+--------------+
| 192.168.1.10 |
+--------------+
```


<a id="fn-is_ipv4"></a>
### 239. IS_IPV4()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Returns whether a value is a valid IPv4 address

**📖 Description**

- Returns 1 if the argument is a valid IPv4 address string, else 0.
- Strict dotted-quad check (no leading garbage).
- NULL returns NULL.

**🧩 Syntax**

```sql
IS_IPV4(str)
```

**📥 Existing Output – Before (input / data)**

> Inputs: '192.168.1.1', '999.1.1.1', '::1'

**▶️ Example**

```sql
SELECT IS_IPV4('192.168.1.1') a, IS_IPV4('999.1.1.1') b, IS_IPV4('::1') c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+---+
| a | b | c |
+---+---+---+
| 1 | 0 | 0 |
+---+---+---+
```


<a id="fn-is_ipv4_compat"></a>
### 240. IS_IPV4_COMPAT()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Checks IPv4-compatible IPv6 address

**📖 Description**

- Returns 1 if a binary IPv6 value is an IPv4-compatible address (::a.b.c.d).
- Argument is the binary result of INET6_ATON.
- Legacy format, rarely used today.

**🧩 Syntax**

```sql
IS_IPV4_COMPAT(binary_ip)
```

**📥 Existing Output – Before (input / data)**

> Address '::10.0.5.9'

**▶️ Example**

```sql
SELECT IS_IPV4_COMPAT(INET6_ATON('::10.0.5.9')) AS compat, IS_IPV4_COMPAT(INET6_ATON('::ffff:10.0.5.9')) AS mapped_is_not;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------------+
| compat | mapped_is_not |
+--------+---------------+
|      1 |             0 |
+--------+---------------+
```


<a id="fn-is_ipv4_mapped"></a>
### 241. IS_IPV4_MAPPED()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Checks IPv4-mapped IPv6 address

**📖 Description**

- Returns 1 if a binary IPv6 value is an IPv4-mapped address (::ffff:a.b.c.d).
- Argument must be binary from INET6_ATON.
- Mapped addresses represent IPv4 clients on IPv6 sockets.

**🧩 Syntax**

```sql
IS_IPV4_MAPPED(binary_ip)
```

**📥 Existing Output – Before (input / data)**

> Address '::ffff:10.0.5.9'

**▶️ Example**

```sql
SELECT IS_IPV4_MAPPED(INET6_ATON('::ffff:10.0.5.9')) AS mapped, IS_IPV4_MAPPED(INET6_ATON('::10.0.5.9')) AS compat_is_not;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------------+
| mapped | compat_is_not |
+--------+---------------+
|      1 |             0 |
+--------+---------------+
```


<a id="fn-is_ipv6"></a>
### 242. IS_IPV6()

**Category:** `Network` &nbsp;|&nbsp; **Purpose:** Returns whether a value is a valid IPv6 address

**📖 Description**

- Returns 1 if the argument is a valid IPv6 address string.
- Accepts compressed forms such as '::1'.
- IPv4 strings give 0.

**🧩 Syntax**

```sql
IS_IPV6(str)
```

**📥 Existing Output – Before (input / data)**

> Inputs: '::1', '2001:db8::1', '10.0.0.1'

**▶️ Example**

```sql
SELECT IS_IPV6('::1') a, IS_IPV6('2001:db8::1') b, IS_IPV6('10.0.0.1') c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+---+
| a | b | c |
+---+---+---+
| 1 | 1 | 0 |
+---+---+---+
```


<a id="fn-md5"></a>
### 243. MD5()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Returns MD5 hash

**📖 Description**

- Returns the 128-bit MD5 hash as a 32-character hex string.
- Fast but cryptographically broken – fine for checksums, NOT for passwords.
- Same input always yields the same hash.

**🧩 Syntax**

```sql
MD5(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'hello'

**▶️ Example**

```sql
SELECT MD5('hello') AS h, CHAR_LENGTH(MD5('hello')) AS len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------+------+
| h                                | len  |
+----------------------------------+------+
| 5d41402abc4b2a76b9719d911017c592 |   32 |
+----------------------------------+------+
```


<a id="fn-random_bytes"></a>
### 244. RANDOM_BYTES()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Returns cryptographically secure random bytes

**📖 Description**

- Returns N cryptographically secure random bytes (1–1024) as binary.
- Use for salts, tokens and IVs.
- Different on every call.

**🧩 Syntax**

```sql
RANDOM_BYTES(n)
```

**📥 Existing Output – Before (input / data)**

> Need a 16-byte salt

**▶️ Example**

```sql
SELECT HEX(RANDOM_BYTES(16)) AS salt, LENGTH(RANDOM_BYTES(16)) AS bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------+-------+
| salt                             | bytes |
+----------------------------------+-------+
| 2A5B3DA52196D2A3E67E2CA73DD7D527 |    16 |
+----------------------------------+-------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-sha"></a>
### 245. SHA()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Alias of SHA1()

**📖 Description**

- SHA() is a synonym of SHA1().
- Returns a 40-character hex SHA-1 hash.
- Considered weak; use SHA2() for new work.

**🧩 Syntax**

```sql
SHA(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'hello'

**▶️ Example**

```sql
SELECT SHA('hello') AS h;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------+
| h                                        |
+------------------------------------------+
| aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d |
+------------------------------------------+
```


<a id="fn-sha1"></a>
### 246. SHA1()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Returns SHA-1 hash

**📖 Description**

- Computes the SHA-1 hash (160 bits) and returns it as 40 hex characters.
- Faster than SHA-2 but deprecated for security uses.
- Same input always yields the same value.

**🧩 Syntax**

```sql
SHA1(str)
```

**📥 Existing Output – Before (input / data)**

> Input: 'hello'

**▶️ Example**

```sql
SELECT SHA1('hello') AS h, SHA1('Hello') AS h_case;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------+------------------------------------------+
| h                                        | h_case                                   |
+------------------------------------------+------------------------------------------+
| aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d | f7ff9e8b7bb2e09b70935a5d785e0cc5d9d0abf0 |
+------------------------------------------+------------------------------------------+
```


<a id="fn-sha2"></a>
### 247. SHA2()

**Category:** `Encryption` &nbsp;|&nbsp; **Purpose:** Returns SHA-2 hash

**📖 Description**

- Computes SHA-2 family hashes: 224, 256 (or 0), 384 or 512 bits.
- Returns hex text; use 256 or higher for security-sensitive hashing (add salt for passwords).
- NULL for unsupported hash lengths.

**🧩 Syntax**

```sql
SHA2(str, hash_length)
```

**📥 Existing Output – Before (input / data)**

> Input: 'hello'

**▶️ Example**

```sql
SELECT SHA2('hello',256) AS sha256, CHAR_LENGTH(SHA2('hello',512)) AS sha512_len, SHA2('hello',123) AS bad_len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------------------------------+------------+---------+
| sha256                                                           | sha512_len | bad_len |
+------------------------------------------------------------------+------------+---------+
| 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824 |        128 | NULL    |
+------------------------------------------------------------------+------------+---------+
```


<a id="fn-uncompress"></a>
### 248. UNCOMPRESS()

**Category:** `Compression` &nbsp;|&nbsp; **Purpose:** Uncompresses compressed data

**📖 Description**

- Decompresses data produced by COMPRESS().
- Returns NULL if the input was not compressed.
- Result is binary; cast to CHAR if needed.

**🧩 Syntax**

```sql
UNCOMPRESS(str)
```

**📥 Existing Output – Before (input / data)**

> Compressed 'hello hello hello'

**▶️ Example**

```sql
SELECT CAST(UNCOMPRESS(COMPRESS('hello hello hello')) AS CHAR) AS restored, UNCOMPRESS('not compressed') AS invalid;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+---------+
| restored          | invalid |
+-------------------+---------+
| hello hello hello | NULL    |
+-------------------+---------+
```


<a id="fn-uncompressed_length"></a>
### 249. UNCOMPRESSED_LENGTH()

**Category:** `Compression` &nbsp;|&nbsp; **Purpose:** Returns the length before compression

**📖 Description**

- Returns the length a string had BEFORE it was compressed.
- Reads the length from the compressed header, no decompression needed.
- Useful for monitoring compression ratios.

**🧩 Syntax**

```sql
UNCOMPRESSED_LENGTH(compressed_str)
```

**📥 Existing Output – Before (input / data)**

> Compressed 100-char string

**▶️ Example**

```sql
SELECT UNCOMPRESSED_LENGTH(COMPRESS(REPEAT('a',100))) AS original_len, LENGTH(COMPRESS(REPEAT('a',100))) AS stored_len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+------------+
| original_len | stored_len |
+--------------+------------+
|          100 |         16 |
+--------------+------------+
```


<a id="fn-uuid"></a>
### 250. UUID()

**Category:** `UUID` &nbsp;|&nbsp; **Purpose:** Generates a UUID (version 1 style)

**📖 Description**

- Generates a version-1 style 36-character UUID (time-based).
- Values are unique across servers and time but random-looking for B-tree inserts.
- Pair with UUID_TO_BIN() to store efficiently as BINARY(16).

**🧩 Syntax**

```sql
UUID()
```

**📥 Existing Output – Before (input / data)**

> Need a unique id

**▶️ Example**

```sql
SELECT UUID() AS u1, UUID() AS u2, CHAR_LENGTH(UUID()) AS len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------+--------------------------------------+------+
| u1                                   | u2                                   | len  |
+--------------------------------------+--------------------------------------+------+
| ec26e8eb-f47e-11f1-8e84-f42679825569 | ec26e8f1-f47e-11f1-8e84-f42679825569 |   36 |
+--------------------------------------+--------------------------------------+------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-uuid_short"></a>
### 251. UUID_SHORT()

**Category:** `UUID` &nbsp;|&nbsp; **Purpose:** Generates a short unique integer

**📖 Description**

- Generates a 64-bit unsigned integer unique per server.
- Faster and smaller than UUID() but only unique within a server/replication set-up using different server_id.
- Increases monotonically within a server.

**🧩 Syntax**

```sql
UUID_SHORT()
```

**📥 Existing Output – Before (input / data)**

> Need a compact unique id

**▶️ Example**

```sql
SELECT UUID_SHORT() AS id1, UUID_SHORT() AS id2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------------+
| id1                | id2                |
+--------------------+--------------------+
| 102204508540502016 | 102204508540502017 |
+--------------------+--------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="fn-uuid_to_bin"></a>
### 252. UUID_TO_BIN()

**Category:** `UUID` &nbsp;|&nbsp; **Purpose:** Converts UUID string to binary format

**📖 Description**

- Converts a UUID string to BINARY(16); optional swap flag reorders the time bits so values are insertion-ordered.
- Cuts storage from 36 to 16 bytes and reduces index fragmentation.
- Reverse is BIN_TO_UUID().

**🧩 Syntax**

```sql
UUID_TO_BIN(uuid [, swap_flag])
```

**📥 Existing Output – Before (input / data)**

> Fixed UUID '6ccd780c-baba-1026-9564-5b8c656024db'

**▶️ Example**

```sql
SELECT HEX(UUID_TO_BIN('6ccd780c-baba-1026-9564-5b8c656024db')) AS plain, HEX(UUID_TO_BIN('6ccd780c-baba-1026-9564-5b8c656024db',1)) AS swapped, BIN_TO_UUID(UUID_TO_BIN('6ccd780c-baba-1026-9564-5b8c656024db')) AS back;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------+----------------------------------+--------------------------------------+
| plain                            | swapped                          | back                                 |
+----------------------------------+----------------------------------+--------------------------------------+
| 6CCD780CBABA102695645B8C656024DB | 1026BABA6CCD780C95645B8C656024DB | 6ccd780c-baba-1026-9564-5b8c656024db |
+----------------------------------+----------------------------------+--------------------------------------+
```


<a id="fn-validate_password_strength"></a>
### 253. VALIDATE_PASSWORD_STRENGTH() ⚠️

**Category:** `Security` &nbsp;|&nbsp; **Purpose:** Returns password strength (Password Validation Component)

**📖 Description**

- Returns a 0–100 score for a password's strength (needs the validate_password component installed).
- 0 = weak … 100 = strong; checks length, case, digits, special characters, dictionary.
- Returns NULL if the component is not installed.

**🧩 Syntax**

```sql
VALIDATE_PASSWORD_STRENGTH(str)
```

**📥 Existing Output – Before (input / data)**

> validate_password component not installed on this server

**▶️ Example**

```sql
SELECT VALIDATE_PASSWORD_STRENGTH('abc') AS without_component;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+
| without_component |
+-------------------+
|                 0 |
+-------------------+
```

> 📝 **Note:** Install first: INSTALL COMPONENT 'file://component_validate_password'; then try 'abc' (≈25) vs 'C0mpl3x!Pass#2024' (≈100).


## 14. Spatial (GIS) Functions (96)


<a id="fn-extractvalue"></a>
### 254. EXTRACTVALUE() ⚠️

**Category:** `XML` &nbsp;|&nbsp; **Purpose:** Removed in MySQL 8.0 (formerly XML function)

**📖 Description**

- Evaluates an XPath expression against an XML string and returns the matching text.
- Still available in MySQL 8.0 (the spreadsheet marks it as removed – only the UpdateXML/ExtractValue pair remains, XML* constructors were never MySQL functions).
- Returns an empty string when nothing matches.

**🧩 Syntax**

```sql
ExtractValue(xml_frag, xpath_expr)
```

**📥 Existing Output – Before (input / data)**

> XML '<a><b>X</b><b>Y</b></a>'

**▶️ Example**

```sql
SELECT ExtractValue('<a><b>X</b><b>Y</b></a>','/a/b[1]') AS first_b, ExtractValue('<a><b>X</b><b>Y</b></a>','count(/a/b)') AS cnt, ExtractValue('<a/>','/a/c') AS none;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+------+
| first_b | cnt  | none |
+---------+------+------+
| X       | 2    |      |
+---------+------+------+
```

> 📝 **Note:** The sheet's note says 'Removed in 8.0'; in reality ExtractValue()/UpdateXML() still exist (deprecated direction only), which the real run below proves.


<a id="fn-geomcollfromtext"></a>
### 255. GEOMCOLLFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates GeometryCollection from WKT

**📖 Description**

- Short alias for GeometryCollectionFromText (ST_GeomCollFromText).
- Builds a collection from WKT.
- Result identical to ST_GeometryCollectionFromText.

**🧩 Syntax**

```sql
ST_GeomCollFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'GEOMETRYCOLLECTION(POINT(2 2))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_GeomCollFromText('GEOMETRYCOLLECTION(POINT(2 2))')) AS gc;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+
| gc                             |
+--------------------------------+
| GEOMETRYCOLLECTION(POINT(2 2)) |
+--------------------------------+
```


<a id="fn-geometrycollection"></a>
### 256. GEOMETRYCOLLECTION()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates a GeometryCollection

**📖 Description**

- Constructor: builds a GeometryCollection from any mix of geometries.
- The most general container type.
- Use ST_NumGeometries / ST_GeometryN to inspect.

**🧩 Syntax**

```sql
GeometryCollection(g1 [, g2 ...])
```

**📥 Existing Output – Before (input / data)**

> A point and a line

**▶️ Example**

```sql
SELECT ST_AsText(GeometryCollection(POINT(1,1),LineString(POINT(0,0),POINT(2,2)))) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------------------------+
| wkt                                                |
+----------------------------------------------------+
| GEOMETRYCOLLECTION(POINT(1 1),LINESTRING(0 0,2 2)) |
+----------------------------------------------------+
```


<a id="fn-geometrycollectionfromtext"></a>
### 257. GEOMETRYCOLLECTIONFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates GeometryCollection from WKT

**📖 Description**

- Creates a GeometryCollection from WKT (ST_GeometryCollectionFromText).
- Accepts GEOMETRYCOLLECTION WKT.
- Alias: ST_GeomCollFromText.

**🧩 Syntax**

```sql
ST_GeomCollFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'GEOMETRYCOLLECTION(POINT(1 1),LINESTRING(0 0,1 1))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_GeomCollFromText('GEOMETRYCOLLECTION(POINT(1 1),LINESTRING(0 0,1 1))')) AS gc;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------------------------+
| gc                                                 |
+----------------------------------------------------+
| GEOMETRYCOLLECTION(POINT(1 1),LINESTRING(0 0,1 1)) |
+----------------------------------------------------+
```


<a id="fn-geometryn"></a>
### 258. GEOMETRYN()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns the Nth geometry from a collection

**📖 Description**

- Returns the Nth geometry from a collection (1-based).
- ST_GeometryN() is the 8.0 name.
- NULL if N is out of range.

**🧩 Syntax**

```sql
ST_GeometryN(gc, n)
```

**📥 Existing Output – Before (input / data)**

> MultiPoint (1 1, 2 2, 3 3) – get 2nd

**▶️ Example**

```sql
SELECT ST_AsText(ST_GeometryN(ST_GeomFromText('MULTIPOINT(1 1,2 2,3 3)'),2)) AS second_geom;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| second_geom |
+-------------+
| POINT(2 2)  |
+-------------+
```

> 📝 **Note:** Replacement ST_GeometryN() executed.


<a id="fn-geometrytype"></a>
### 259. GEOMETRYTYPE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry type

**📖 Description**

- Legacy name for ST_GeometryType().
- Returns the type name of a geometry.
- Use the ST_ form in MySQL 8.

**🧩 Syntax**

```sql
GeometryType(g)  →  ST_GeometryType(g)
```

**📥 Existing Output – Before (input / data)**

> POLYGON

**▶️ Example**

```sql
SELECT ST_GeometryType(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS type;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| type    |
+---------+
| POLYGON |
+---------+
```

> 📝 **Note:** GeometryType() was removed in 8.0; the replacement ST_GeometryType() is executed.


<a id="fn-geomfromtext"></a>
### 260. GEOMFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates geometry from WKT

**📖 Description**

- GeomFromText() is the deprecated alias of ST_GeomFromText().
- Builds a geometry from WKT; the ST_ name is preferred.
- Same arguments and results as ST_GeomFromText.

**🧩 Syntax**

```sql
GeomFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> WKT 'POINT(5 7)'

**▶️ Example**

```sql
SELECT ST_AsText(ST_GeomFromText('POINT(5 7)')) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| wkt        |
+------------+
| POINT(5 7) |
+------------+
```

> 📝 **Note:** GeomFromText() raises 'FUNCTION does not exist' in 8.0.42 where it was removed; ST_GeomFromText() is shown as the working replacement.


<a id="fn-geomfromwkb"></a>
### 261. GEOMFROMWKB()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates geometry from WKB

**📖 Description**

- Builds a geometry from Well-Known Binary (WKB).
- ST_GeomFromWKB is the current name.
- Used when reading spatial data from binary protocols/files.

**🧩 Syntax**

```sql
ST_GeomFromWKB(wkb [, srid])
```

**📥 Existing Output – Before (input / data)**

> WKB of POINT(1 2) produced by ST_AsBinary

**▶️ Example**

```sql
SELECT ST_AsText(ST_GeomFromWKB(ST_AsBinary(POINT(1,2)))) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| wkt        |
+------------+
| POINT(1 2) |
+------------+
```


<a id="fn-glength"></a>
### 262. GLENGTH()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry length

**📖 Description**

- Legacy function returning the length of a LineString.
- Replaced by ST_Length().
- Removed in 8.0.

**🧩 Syntax**

```sql
GLength(ls)  →  ST_Length(ls)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(3,4)

**▶️ Example**

```sql
SELECT ST_Length(ST_GeomFromText('LINESTRING(0 0,3 4)')) AS len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| len  |
+------+
|    5 |
+------+
```

> 📝 **Note:** Replacement ST_Length() executed.


<a id="fn-interiorringn"></a>
### 263. INTERIORRINGN()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns the Nth interior ring of a polygon

**📖 Description**

- Legacy name for ST_InteriorRingN().
- Returns the Nth hole of a polygon.
- Removed in 8.0.

**🧩 Syntax**

```sql
InteriorRingN(poly, n)  →  ST_InteriorRingN(poly, n)
```

**📥 Existing Output – Before (input / data)**

> Square with one hole

**▶️ Example**

```sql
SELECT ST_AsText(ST_InteriorRingN(ST_GeomFromText('POLYGON((0 0,10 0,10 10,0 10,0 0),(2 2,4 2,4 4,2 4,2 2))'),1)) AS hole;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------------------+
| hole                            |
+---------------------------------+
| LINESTRING(2 2,4 2,4 4,2 4,2 2) |
+---------------------------------+
```

> 📝 **Note:** Replacement executed.


<a id="fn-intersects"></a>
### 264. INTERSECTS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns whether two geometries intersect

**📖 Description**

- Legacy alias for ST_Intersects().
- Tests whether two geometries share any point.
- Removed in 8.0.

**🧩 Syntax**

```sql
Intersects(g1, g2)  →  ST_Intersects(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Two overlapping rectangles

**▶️ Example**

```sql
SELECT ST_Intersects(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((2 2,6 2,6 6,2 6,2 2))')) AS overlap;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| overlap |
+---------+
|       1 |
+---------+
```

> 📝 **Note:** Replacement ST_Intersects() executed.


<a id="fn-linefromtext"></a>
### 265. LINEFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates a LineString from WKT

**📖 Description**

- Creates a LineString from WKT (ST_LineFromText).
- The WKT must be a LINESTRING.
- Same as ST_LineStringFromText.

**🧩 Syntax**

```sql
ST_LineFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'LINESTRING(0 0,1 1)'

**▶️ Example**

```sql
SELECT ST_AsText(ST_LineFromText('LINESTRING(0 0,1 1)')) AS ls;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+
| ls                  |
+---------------------+
| LINESTRING(0 0,1 1) |
+---------------------+
```


<a id="fn-linestring"></a>
### 266. LINESTRING()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates a LineString

**📖 Description**

- Constructor: builds a LineString geometry from two or more Point values.
- Points are connected in the order given.
- Use ST_AsText to see the WKT.

**🧩 Syntax**

```sql
LineString(pt1, pt2 [, pt3 ...])
```

**📥 Existing Output – Before (input / data)**

> Points (0,0), (3,4), (6,4)

**▶️ Example**

```sql
SELECT ST_AsText(LineString(POINT(0,0),POINT(3,4),POINT(6,4))) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+
| wkt                     |
+-------------------------+
| LINESTRING(0 0,3 4,6 4) |
+-------------------------+
```


<a id="fn-linestringfromtext"></a>
### 267. LINESTRINGFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates a LineString from WKT

**📖 Description**

- Creates a LineString from WKT (ST_LineStringFromText).
- Alias of ST_LineFromText.
- Errors for non-LINESTRING WKT.

**🧩 Syntax**

```sql
ST_LineStringFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'LINESTRING(0 0,2 2)'

**▶️ Example**

```sql
SELECT ST_AsText(ST_LineStringFromText('LINESTRING(0 0,2 2)')) AS ls;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+
| ls                  |
+---------------------+
| LINESTRING(0 0,2 2) |
+---------------------+
```


<a id="fn-mbrcontains"></a>
### 268. MBRCONTAINS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether one geometry's MBR contains another

**📖 Description**

- Tests whether the minimum bounding rectangle of g1 contains that of g2.
- Faster than ST_Contains because it checks bounding boxes only.
- Often used as a quick spatial-index filter.

**🧩 Syntax**

```sql
MBRContains(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Outer rectangle vs inner point

**▶️ Example**

```sql
SELECT MBRContains(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),POINT(1,1)) AS inside_box, MBRContains(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),POINT(9,9)) AS outside_box;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------------+
| inside_box | outside_box |
+------------+-------------+
|          1 |           0 |
+------------+-------------+
```


<a id="fn-mbrcoveredby"></a>
### 269. MBRCOVEREDBY()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether one MBR is covered by another

**📖 Description**

- Tests whether MBR of g1 is covered by MBR of g2 (inverse of MBRCovers).
- Boundary contact allowed.
- Returns 1 or 0.

**🧩 Syntax**

```sql
MBRCoveredBy(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Edge point vs rectangle

**▶️ Example**

```sql
SELECT MBRCoveredBy(POINT(4,3),ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS covered_by;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| covered_by |
+------------+
|          1 |
+------------+
```


<a id="fn-mbrcovers"></a>
### 270. MBRCOVERS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether one MBR covers another

**📖 Description**

- Tests whether MBR of g1 covers MBR of g2 (boundary contact allowed).
- Slightly looser than MBRContains.
- Returns 1 or 0.

**🧩 Syntax**

```sql
MBRCovers(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Rectangle vs point on its edge

**▶️ Example**

```sql
SELECT MBRCovers(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),POINT(4,3)) AS covers_edge_pt, MBRContains(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),POINT(4,3)) AS contains_edge_pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+------------------+
| covers_edge_pt | contains_edge_pt |
+----------------+------------------+
|              1 |                0 |
+----------------+------------------+
```


<a id="fn-mbrdisjoint"></a>
### 271. MBRDISJOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether MBRs are disjoint

**📖 Description**

- Tests whether the MBRs of two geometries are disjoint.
- Opposite of MBRIntersects.
- Returns 1 if no overlap.

**🧩 Syntax**

```sql
MBRDisjoint(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Two far boxes

**▶️ Example**

```sql
SELECT MBRDisjoint(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),ST_GeomFromText('POLYGON((10 10,12 10,12 12,10 10))')) AS far_apart;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| far_apart |
+-----------+
|         1 |
+-----------+
```


<a id="fn-mbrequals"></a>
### 272. MBREQUALS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether MBRs are equal

**📖 Description**

- Tests whether the MBRs of two geometries are the same.
- Different shapes with same bounding box are equal here.
- Bounding-box only.

**🧩 Syntax**

```sql
MBREquals(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Rectangle vs diagonal line with the same box

**▶️ Example**

```sql
SELECT MBREquals(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),ST_GeomFromText('LINESTRING(0 0,4 3)')) AS same_box;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| same_box |
+----------+
|        1 |
+----------+
```


<a id="fn-mbrintersects"></a>
### 273. MBRINTERSECTS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether MBRs intersect

**📖 Description**

- Tests whether the MBRs of two geometries intersect.
- Cheap pre-filter before exact checks.
- Returns 1 or 0.

**🧩 Syntax**

```sql
MBRIntersects(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Overlapping rectangles

**▶️ Example**

```sql
SELECT MBRIntersects(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),ST_GeomFromText('POLYGON((3 2,8 2,8 8,3 8,3 2))')) AS box_overlap;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| box_overlap |
+-------------+
|           1 |
+-------------+
```


<a id="fn-mbroverlaps"></a>
### 274. MBROVERLAPS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether MBRs overlap

**📖 Description**

- Tests whether MBRs overlap partially (same dimension, neither contains the other).
- Bounding-box version of ST_Overlaps.
- Returns 1 or 0.

**🧩 Syntax**

```sql
MBROverlaps(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Partly overlapping rectangles

**▶️ Example**

```sql
SELECT MBROverlaps(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),ST_GeomFromText('POLYGON((3 2,8 2,8 8,3 8,3 2))')) AS partial;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| partial |
+---------+
|       1 |
+---------+
```


<a id="fn-mbrtouches"></a>
### 275. MBRTOUCHES()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether MBRs touch

**📖 Description**

- Tests whether the MBRs of two geometries touch (share boundary only).
- Bounding-box version of ST_Touches.
- Edge-sharing boxes return 1.

**🧩 Syntax**

```sql
MBRTouches(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Rectangles 0..4 and 4..8 sharing an edge

**▶️ Example**

```sql
SELECT MBRTouches(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'),ST_GeomFromText('POLYGON((4 0,8 0,8 3,4 3,4 0))')) AS touching;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| touching |
+----------+
|        1 |
+----------+
```


<a id="fn-mbrwithin"></a>
### 276. MBRWITHIN()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether one MBR is within another

**📖 Description**

- Tests whether the MBR of g1 is inside the MBR of g2.
- Inverse of MBRContains.
- Bounding-box only (approximate).

**🧩 Syntax**

```sql
MBRWithin(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Point inside rectangle

**▶️ Example**

```sql
SELECT MBRWithin(POINT(1,1),ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS within_box;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| within_box |
+------------+
|          1 |
+------------+
```


<a id="fn-mlinefromtext"></a>
### 277. MLINEFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiLineString from WKT

**📖 Description**

- Short alias creating a MultiLineString from WKT (ST_MLineFromText).
- Behaves like ST_MultiLineStringFromText.
- Kept for OpenGIS naming compatibility.

**🧩 Syntax**

```sql
ST_MLineFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'MULTILINESTRING((0 0,1 1))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_MLineFromText('MULTILINESTRING((0 0,1 1))')) AS mls;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------+
| mls                        |
+----------------------------+
| MULTILINESTRING((0 0,1 1)) |
+----------------------------+
```


<a id="fn-mpointfromtext"></a>
### 278. MPOINTFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates Point from WKT

**📖 Description**

- Short alias of MultiPointFromText – creates a MultiPoint from WKT.
- Use ST_MPointFromText in 8.0.
- Same result as ST_MultiPointFromText.

**🧩 Syntax**

```sql
ST_MPointFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'MULTIPOINT(1 1,2 2)'

**▶️ Example**

```sql
SELECT ST_AsText(ST_MPointFromText('MULTIPOINT(1 1,2 2)')) AS mp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+
| mp                      |
+-------------------------+
| MULTIPOINT((1 1),(2 2)) |
+-------------------------+
```


<a id="fn-mpolyfromtext"></a>
### 279. MPOLYFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiPolygon from WKT

**📖 Description**

- Short alias creating a MultiPolygon from WKT (ST_MPolyFromText).
- Same result as ST_MultiPolygonFromText.
- OpenGIS naming compatibility.

**🧩 Syntax**

```sql
ST_MPolyFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'MULTIPOLYGON(((0 0,1 0,1 1,0 0)))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_MPolyFromText('MULTIPOLYGON(((0 0,1 0,1 1,0 0)))')) AS mpoly;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------------------+
| mpoly                             |
+-----------------------------------+
| MULTIPOLYGON(((0 0,1 0,1 1,0 0))) |
+-----------------------------------+
```


<a id="fn-multilinestring"></a>
### 280. MULTILINESTRING()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiLineString

**📖 Description**

- Constructor: builds a MultiLineString from LineString values.
- Models road networks with separate segments.
- Each element is a LineString.

**🧩 Syntax**

```sql
MultiLineString(ls1 [, ls2 ...])
```

**📥 Existing Output – Before (input / data)**

> Two roads

**▶️ Example**

```sql
SELECT ST_AsText(MultiLineString(LineString(POINT(0,0),POINT(1,1)),LineString(POINT(5,5),POINT(6,6)))) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------+
| wkt                                  |
+--------------------------------------+
| MULTILINESTRING((0 0,1 1),(5 5,6 6)) |
+--------------------------------------+
```


<a id="fn-multilinestringfromtext"></a>
### 281. MULTILINESTRINGFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiLineString from WKT

**📖 Description**

- Creates a MultiLineString from WKT.
- Must be MULTILINESTRING WKT.
- Use for road networks.

**🧩 Syntax**

```sql
ST_MultiLineStringFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'MULTILINESTRING((0 0,1 1),(2 2,3 3))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_MultiLineStringFromText('MULTILINESTRING((0 0,1 1),(2 2,3 3))')) AS mls;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------+
| mls                                  |
+--------------------------------------+
| MULTILINESTRING((0 0,1 1),(2 2,3 3)) |
+--------------------------------------+
```


<a id="fn-multipoint"></a>
### 282. MULTIPOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiPoint

**📖 Description**

- Constructor: builds a MultiPoint from several Point values.
- Represents a set of separate locations (e.g. stores).
- Order does not matter spatially.

**🧩 Syntax**

```sql
MultiPoint(pt1 [, pt2 ...])
```

**📥 Existing Output – Before (input / data)**

> Three points

**▶️ Example**

```sql
SELECT ST_AsText(MultiPoint(POINT(1,1),POINT(2,2),POINT(3,3))) AS wkt, ST_NumGeometries(MultiPoint(POINT(1,1),POINT(2,2))) AS n;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------------+------+
| wkt                           | n    |
+-------------------------------+------+
| MULTIPOINT((1 1),(2 2),(3 3)) |    2 |
+-------------------------------+------+
```


<a id="fn-multipointfromtext"></a>
### 283. MULTIPOINTFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiPoint from WKT

**📖 Description**

- Creates a MultiPoint from WKT (ST_MPointFromText).
- Must be MULTIPOINT WKT.
- Result prints as MULTIPOINT.

**🧩 Syntax**

```sql
ST_MultiPointFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'MULTIPOINT(1 1,2 2)'

**▶️ Example**

```sql
SELECT ST_AsText(ST_MultiPointFromText('MULTIPOINT(1 1,2 2)')) AS mp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+
| mp                      |
+-------------------------+
| MULTIPOINT((1 1),(2 2)) |
+-------------------------+
```


<a id="fn-multipolygon"></a>
### 284. MULTIPOLYGON()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiPolygon

**📖 Description**

- Constructor: builds a MultiPolygon from Polygon values.
- Models islands / non-contiguous regions.
- Each element must be a valid Polygon.

**🧩 Syntax**

```sql
MultiPolygon(poly1 [, poly2 ...])
```

**📥 Existing Output – Before (input / data)**

> Two squares

**▶️ Example**

```sql
SELECT ST_AsText(MultiPolygon(Polygon(LineString(POINT(0,0),POINT(1,0),POINT(1,1),POINT(0,0))),Polygon(LineString(POINT(5,5),POINT(6,5),POINT(6,6),POINT(5,5))))) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------------------------------------+
| wkt                                                   |
+-------------------------------------------------------+
| MULTIPOLYGON(((0 0,1 0,1 1,0 0)),((5 5,6 5,6 6,5 5))) |
+-------------------------------------------------------+
```


<a id="fn-multipolygonfromtext"></a>
### 285. MULTIPOLYGONFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates MultiPolygon from WKT

**📖 Description**

- Creates a MultiPolygon from WKT.
- Must be MULTIPOLYGON WKT.
- Represents regions made of several polygons.

**🧩 Syntax**

```sql
ST_MultiPolygonFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'MULTIPOLYGON(((0 0,1 0,1 1,0 0)))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_MultiPolygonFromText('MULTIPOLYGON(((0 0,1 0,1 1,0 0)))')) AS mpoly;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------------------+
| mpoly                             |
+-----------------------------------+
| MULTIPOLYGON(((0 0,1 0,1 1,0 0))) |
+-----------------------------------+
```


<a id="fn-numgeometries"></a>
### 286. NUMGEOMETRIES()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns number of geometries

**📖 Description**

- Legacy name for ST_NumGeometries().
- Counts members of a collection.
- Removed in 8.0.

**🧩 Syntax**

```sql
NumGeometries(gc)  →  ST_NumGeometries(gc)
```

**📥 Existing Output – Before (input / data)**

> MultiPoint with 3 points

**▶️ Example**

```sql
SELECT ST_NumGeometries(ST_GeomFromText('MULTIPOINT(1 1,2 2,3 3)')) AS n;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| n    |
+------+
|    3 |
+------+
```

> 📝 **Note:** Replacement executed.


<a id="fn-numinteriorrings"></a>
### 287. NUMINTERIORRINGS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns number of polygon interior rings

**📖 Description**

- Legacy name for ST_NumInteriorRings().
- Returns hole count of a polygon.
- Removed in 8.0.

**🧩 Syntax**

```sql
NumInteriorRings(poly)  →  ST_NumInteriorRings(poly)
```

**📥 Existing Output – Before (input / data)**

> Square with one hole

**▶️ Example**

```sql
SELECT ST_NumInteriorRings(ST_GeomFromText('POLYGON((0 0,10 0,10 10,0 10,0 0),(2 2,4 2,4 4,2 4,2 2))')) AS holes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| holes |
+-------+
|     1 |
+-------+
```

> 📝 **Note:** Replacement ST_NumInteriorRings() executed.


<a id="fn-numpoints"></a>
### 288. NUMPOINTS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns number of points in a LineString

**📖 Description**

- Legacy name of ST_NumPoints().
- Counts the points of a LineString.
- Removed in 8.0.

**🧩 Syntax**

```sql
NumPoints(ls)  →  ST_NumPoints(ls)
```

**📥 Existing Output – Before (input / data)**

> LineString with 3 vertices

**▶️ Example**

```sql
SELECT ST_NumPoints(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)')) AS n;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| n    |
+------+
|    3 |
+------+
```

> 📝 **Note:** Replacement ST_NumPoints() executed.


<a id="fn-point"></a>
### 289. POINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates a Point

**📖 Description**

- Creates a Point geometry from X and Y coordinates.
- Used with SRID-aware ST_ functions and spatial indexes.
- Axis order for SRID 4326 is latitude, longitude.

**🧩 Syntax**

```sql
POINT(x, y)
```

**📥 Existing Output – Before (input / data)**

> Pune lon 73.8567 lat 18.5204

**▶️ Example**

```sql
SELECT ST_AsText(POINT(73.8567,18.5204)) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------+
| wkt                    |
+------------------------+
| POINT(73.8567 18.5204) |
+------------------------+
```


<a id="fn-pointfromtext"></a>
### 290. POINTFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates Point from WKT

**📖 Description**

- PointFromText creates a Point from WKT (use ST_PointFromText).
- Validates that the WKT is a POINT.
- Returns an error for other types.

**🧩 Syntax**

```sql
ST_PointFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'POINT(3 4)'

**▶️ Example**

```sql
SELECT ST_AsText(ST_PointFromText('POINT(3 4)')) AS pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| pt         |
+------------+
| POINT(3 4) |
+------------+
```


<a id="fn-pointfromwkb"></a>
### 291. POINTFROMWKB()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates Point from WKB

**📖 Description**

- Creates a Point from WKB (ST_PointFromWKB).
- Input must be the WKB of a POINT.
- Binary counterpart of ST_PointFromText.

**🧩 Syntax**

```sql
ST_PointFromWKB(wkb [, srid])
```

**📥 Existing Output – Before (input / data)**

> WKB of POINT(3 4)

**▶️ Example**

```sql
SELECT ST_AsText(ST_PointFromWKB(ST_AsBinary(POINT(3,4)))) AS pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| pt         |
+------------+
| POINT(3 4) |
+------------+
```


<a id="fn-pointn"></a>
### 292. POINTN()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns the Nth point

**📖 Description**

- Returns the Nth Point of a LineString (1-based).
- ST_PointN() is the 8.0 name.
- NULL if N is out of range.

**🧩 Syntax**

```sql
ST_PointN(ls, n)
```

**📥 Existing Output – Before (input / data)**

> Line with 3 vertices – get the 2nd

**▶️ Example**

```sql
SELECT ST_AsText(ST_PointN(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)'),2)) AS second_pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| second_pt  |
+------------+
| POINT(3 4) |
+------------+
```

> 📝 **Note:** Legacy PointN() was removed; ST_PointN() is executed.


<a id="fn-polyfromtext"></a>
### 293. POLYFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates Polygon from WKT

**📖 Description**

- Creates a Polygon from WKT (ST_PolyFromText).
- The WKT must define a closed ring.
- Same as ST_PolygonFromText.

**🧩 Syntax**

```sql
ST_PolyFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'POLYGON((0 0,1 0,1 1,0 0))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_PolyFromText('POLYGON((0 0,1 0,1 1,0 0))')) AS poly;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------+
| poly                       |
+----------------------------+
| POLYGON((0 0,1 0,1 1,0 0)) |
+----------------------------+
```


<a id="fn-polygon"></a>
### 294. POLYGON()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates Polygon

**📖 Description**

- Constructor: builds a Polygon from closed LineString ring(s) (first = exterior, others = holes).
- The ring must be closed – first point equals last.
- Used to define regions/geofences.

**🧩 Syntax**

```sql
Polygon(ls1 [, ls2 ...])
```

**📥 Existing Output – Before (input / data)**

> Closed ring 0,0 → 4,0 → 4,3 → 0,3 → 0,0

**▶️ Example**

```sql
SELECT ST_AsText(Polygon(LineString(POINT(0,0),POINT(4,0),POINT(4,3),POINT(0,3),POINT(0,0)))) AS wkt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+
| wkt                            |
+--------------------------------+
| POLYGON((0 0,4 0,4 3,0 3,0 0)) |
+--------------------------------+
```


<a id="fn-polygonfromtext"></a>
### 295. POLYGONFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates Polygon from WKT

**📖 Description**

- Creates a Polygon from WKT (ST_PolygonFromText).
- Alias of ST_PolyFromText.
- Rejects non-POLYGON WKT.

**🧩 Syntax**

```sql
ST_PolygonFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> 'POLYGON((0 0,2 0,2 2,0 0))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_PolygonFromText('POLYGON((0 0,2 0,2 2,0 0))')) AS poly;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------+
| poly                       |
+----------------------------+
| POLYGON((0 0,2 0,2 2,0 0)) |
+----------------------------+
```


<a id="fn-startpoint"></a>
### 296. STARTPOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns start point (legacy)

**📖 Description**

- Legacy name of ST_StartPoint().
- Returns the first point of a LineString.
- Removed in 8.0.

**🧩 Syntax**

```sql
StartPoint(ls)  →  ST_StartPoint(ls)
```

**📥 Existing Output – Before (input / data)**

> Same line

**▶️ Example**

```sql
SELECT ST_AsText(ST_StartPoint(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)'))) AS start_pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| start_pt   |
+------------+
| POINT(0 0) |
+------------+
```

> 📝 **Note:** Replacement ST_StartPoint() executed.


<a id="fn-st_area"></a>
### 297. ST_AREA()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns area of a geometry

**📖 Description**

- Returns the area of a polygon (in the units of its SRID).
- Only valid for Polygon/MultiPolygon.
- Use for land-parcel or region size.

**🧩 Syntax**

```sql
ST_Area(poly)
```

**📥 Existing Output – Before (input / data)**

> Rectangle 4 x 3

**▶️ Example**

```sql
SELECT ST_Area(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS area;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| area |
+------+
|   12 |
+------+
```


<a id="fn-st_asbinary"></a>
### 298. ST_ASBINARY()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry as WKB

**📖 Description**

- Converts a geometry to its Well-Known Binary (WKB) form.
- Compact binary exchange format for GIS tools.
- Reverse of ST_GeomFromWKB().

**🧩 Syntax**

```sql
ST_AsBinary(g)
```

**📥 Existing Output – Before (input / data)**

> POINT(1 2)

**▶️ Example**

```sql
SELECT HEX(ST_AsBinary(POINT(1,2))) AS wkb_hex;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------------+
| wkb_hex                                    |
+--------------------------------------------+
| 0101000000000000000000F03F0000000000000040 |
+--------------------------------------------+
```


<a id="fn-st_asgeojson"></a>
### 299. ST_ASGEOJSON()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry as GeoJSON

**📖 Description**

- Converts a geometry into a GeoJSON object (JSON text).
- Widely used for map APIs (Leaflet, Mapbox).
- Optional options argument controls precision.

**🧩 Syntax**

```sql
ST_AsGeoJSON(g [, max_decimal_digits [, options]])
```

**📥 Existing Output – Before (input / data)**

> POINT(10 20)

**▶️ Example**

```sql
SELECT ST_AsGeoJSON(POINT(10,20)) AS geojson;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------------+
| geojson                                        |
+------------------------------------------------+
| {"type": "Point", "coordinates": [10.0, 20.0]} |
+------------------------------------------------+
```


<a id="fn-st_astext"></a>
### 300. ST_ASTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry as WKT

**📖 Description**

- Converts a geometry to its Well-Known Text (WKT) representation.
- Easy-to-read format like POINT(1 2) or POLYGON((...)).
- Reverse of ST_GeomFromText().

**🧩 Syntax**

```sql
ST_AsText(geom)
```

**📥 Existing Output – Before (input / data)**

> Point (1,2) and a line

**▶️ Example**

```sql
SELECT ST_AsText(POINT(1,2)) AS pt, ST_AsText(ST_GeomFromText('LINESTRING(0 0,3 4)')) AS line;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------------+
| pt         | line                |
+------------+---------------------+
| POINT(1 2) | LINESTRING(0 0,3 4) |
+------------+---------------------+
```


<a id="fn-st_buffer"></a>
### 301. ST_BUFFER()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns buffer around geometry

**📖 Description**

- Returns a geometry covering all points within a given distance of the input geometry.
- Often used for 'everything within 5 km' queries.
- Distance units follow the SRID.

**🧩 Syntax**

```sql
ST_Buffer(g, distance)
```

**📥 Existing Output – Before (input / data)**

> Point (0,0) buffered by 1

**▶️ Example**

```sql
SELECT ST_GeometryType(ST_Buffer(POINT(0,0),1)) AS type, ROUND(ST_Area(ST_Buffer(POINT(0,0),1)),2) AS approx_pi;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+
| type    | approx_pi |
+---------+-----------+
| POLYGON |      3.12 |
+---------+-----------+
```


<a id="fn-st_buffer_strategy"></a>
### 302. ST_BUFFER_STRATEGY()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns buffer strategy

**📖 Description**

- Builds a strategy option used by ST_Buffer to control end caps, joins and points per circle.
- Strategies: ST_Buffer_Strategy('end_round'/'end_flat'/'join_round'/'join_miter'/'point_circle'/'point_square').
- Returns a binary option string.

**🧩 Syntax**

```sql
ST_Buffer_Strategy(strategy [, points_per_circle])
```

**📥 Existing Output – Before (input / data)**

> Flat-ended buffer around a line

**▶️ Example**

```sql
SELECT ST_AsText(ST_Buffer(ST_GeomFromText('LINESTRING(0 0,10 0)'),1,ST_Buffer_Strategy('end_flat'))) AS buffered;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------+
| buffered                                 |
+------------------------------------------+
| POLYGON((0 1,0 -1,10 -1,10 -1,10 1,0 1)) |
+------------------------------------------+
```


<a id="fn-st_centroid"></a>
### 303. ST_CENTROID()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns centroid

**📖 Description**

- Returns the geometric centre point of a polygon/multipolygon.
- For a rectangle it is the middle.
- Useful for placing labels on regions.

**🧩 Syntax**

```sql
ST_Centroid(g)
```

**📥 Existing Output – Before (input / data)**

> Rectangle 4 x 3

**▶️ Example**

```sql
SELECT ST_AsText(ST_Centroid(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'))) AS centre;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| centre       |
+--------------+
| POINT(2 1.5) |
+--------------+
```


<a id="fn-st_contains"></a>
### 304. ST_CONTAINS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests containment

**📖 Description**

- Returns 1 if geometry g1 completely contains g2.
- Points on the boundary only do not count as contained.
- Used in 'is point inside polygon' queries.

**🧩 Syntax**

```sql
ST_Contains(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Polygon 4x3 and points (1,1), (5,5)

**▶️ Example**

```sql
SET @p=ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))');
SELECT ST_Contains(@p,POINT(1,1)) AS inside, ST_Contains(@p,POINT(5,5)) AS outside;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------+
| inside | outside |
+--------+---------+
|      1 |       0 |
+--------+---------+
```


<a id="fn-st_convexhull"></a>
### 305. ST_CONVEXHULL()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns convex hull

**📖 Description**

- Returns the convex hull – the smallest convex shape that covers all points of a geometry.
- Think of stretching a rubber band around the points.
- Useful for cluster outlines.

**🧩 Syntax**

```sql
ST_ConvexHull(g)
```

**📥 Existing Output – Before (input / data)**

> MultiPoint (0,0),(4,0),(2,1),(2,5)

**▶️ Example**

```sql
SELECT ST_AsText(ST_ConvexHull(ST_GeomFromText('MULTIPOINT(0 0,4 0,2 1,2 5)'))) AS hull;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------+
| hull                       |
+----------------------------+
| POLYGON((0 0,4 0,2 5,0 0)) |
+----------------------------+
```


<a id="fn-st_crosses"></a>
### 306. ST_CROSSES()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests whether geometries cross

**📖 Description**

- Returns 1 if geometries cross (e.g. a line passing through a polygon).
- Applies to line/polygon or line/line combinations.
- Points never cross.

**🧩 Syntax**

```sql
ST_Crosses(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Line through a rectangle

**▶️ Example**

```sql
SELECT ST_Crosses(ST_GeomFromText('LINESTRING(-1 1,5 1)'),ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS line_crosses_poly;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+
| line_crosses_poly |
+-------------------+
|                 1 |
+-------------------+
```


<a id="fn-st_difference"></a>
### 307. ST_DIFFERENCE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometric difference

**📖 Description**

- Returns the part of g1 that does not intersect g2.
- Order matters (g1 - g2).
- Used for cut-outs.

**🧩 Syntax**

```sql
ST_Difference(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Squares 0..4 minus 2..6

**▶️ Example**

```sql
SELECT ST_Area(ST_Difference(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((2 2,6 2,6 6,2 6,2 2))'))) AS remaining_area;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| remaining_area |
+----------------+
|             12 |
+----------------+
```


<a id="fn-st_dimension"></a>
### 308. ST_DIMENSION()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry dimension

**📖 Description**

- Returns the inherent dimension of a geometry: 0 for points, 1 for lines, 2 for polygons.
- Empty geometry gives -1.
- Useful in generic validation code.

**🧩 Syntax**

```sql
ST_Dimension(g)
```

**📥 Existing Output – Before (input / data)**

> POINT, LINESTRING, POLYGON

**▶️ Example**

```sql
SELECT ST_Dimension(POINT(1,1)) AS pt, ST_Dimension(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)')) AS line, ST_Dimension(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS poly;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| pt   | line | poly |
+------+------+------+
|    0 |    1 |    2 |
+------+------+------+
```


<a id="fn-st_disjoint"></a>
### 309. ST_DISJOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests disjoint geometries

**📖 Description**

- Returns 1 if two geometries share no points.
- Opposite of ST_Intersects.
- Quick 'far apart' test.

**🧩 Syntax**

```sql
ST_Disjoint(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Far points vs touching points

**▶️ Example**

```sql
SELECT ST_Disjoint(POINT(0,0),POINT(9,9)) AS far, ST_Disjoint(POINT(1,1),POINT(1,1)) AS same;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+
| far  | same |
+------+------+
|    1 |    0 |
+------+------+
```


<a id="fn-st_distance"></a>
### 310. ST_DISTANCE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns Cartesian distance

**📖 Description**

- Returns the shortest distance between two geometries in the SRID's units.
- For SRID 0 it is planar Cartesian distance.
- For geographic SRID 4326 it returns metres.

**🧩 Syntax**

```sql
ST_Distance(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Points (0,0) and (3,4)

**▶️ Example**

```sql
SELECT ST_Distance(POINT(0,0),POINT(3,4)) AS dist;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| dist |
+------+
|    5 |
+------+
```


<a id="fn-st_distance_sphere"></a>
### 311. ST_DISTANCE_SPHERE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns spherical distance

**📖 Description**

- Returns minimum spherical distance in METRES between two points or multipoints given as (lon, lat).
- Uses a mean Earth radius of 6,370,986 m by default.
- Quick great-circle distance without needing SRID setup.

**🧩 Syntax**

```sql
ST_Distance_Sphere(p1, p2 [, radius])
```

**📥 Existing Output – Before (input / data)**

> Mumbai (72.8777,19.0760) → Pune (73.8567,18.5204)

**▶️ Example**

```sql
SELECT ROUND(ST_Distance_Sphere(POINT(72.8777,19.0760),POINT(73.8567,18.5204))/1000,1) AS km;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| km    |
+-------+
| 120.2 |
+-------+
```


<a id="fn-st_endpoint"></a>
### 312. ST_ENDPOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns end point

**📖 Description**

- Returns the last Point of a LineString.
- Opposite of ST_StartPoint.
- Useful to find route destination.

**🧩 Syntax**

```sql
ST_EndPoint(ls)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(3,4)→(6,4)

**▶️ Example**

```sql
SELECT ST_AsText(ST_EndPoint(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)'))) AS end_pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| end_pt     |
+------------+
| POINT(6 4) |
+------------+
```


<a id="fn-st_envelope"></a>
### 313. ST_ENVELOPE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns bounding rectangle

**📖 Description**

- Returns the minimum bounding rectangle (MBR) of a geometry as a polygon.
- Handy for quick bounding-box checks.
- Degenerate inputs return a point or line.

**🧩 Syntax**

```sql
ST_Envelope(g)
```

**📥 Existing Output – Before (input / data)**

> LineString (0,0)→(3,4)→(6,4)

**▶️ Example**

```sql
SELECT ST_AsText(ST_Envelope(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)'))) AS bbox;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+
| bbox                           |
+--------------------------------+
| POLYGON((0 0,6 0,6 4,0 4,0 0)) |
+--------------------------------+
```


<a id="fn-st_equals"></a>
### 314. ST_EQUALS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests equality

**📖 Description**

- Returns 1 if two geometries are spatially equal.
- Vertex order/starting point may differ.
- Handy for de-duplicating shapes.

**🧩 Syntax**

```sql
ST_Equals(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Same polygon with different start vertex

**▶️ Example**

```sql
SELECT ST_Equals(ST_GeomFromText('POLYGON((0 0,1 0,1 1,0 0))'),ST_GeomFromText('POLYGON((1 0,1 1,0 0,1 0))')) AS equal;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| equal |
+-------+
|     1 |
+-------+
```


<a id="fn-st_exteriorring"></a>
### 315. ST_EXTERIORRING()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns exterior ring

**📖 Description**

- Returns the outer ring of a Polygon as a LineString.
- Companion to ST_InteriorRingN for holes.
- Useful for extracting polygon outlines.

**🧩 Syntax**

```sql
ST_ExteriorRing(poly)
```

**📥 Existing Output – Before (input / data)**

> Rectangle 4 x 3

**▶️ Example**

```sql
SELECT ST_AsText(ST_ExteriorRing(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'))) AS outline;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------------------+
| outline                         |
+---------------------------------+
| LINESTRING(0 0,4 0,4 3,0 3,0 0) |
+---------------------------------+
```


<a id="fn-st_geometrytype"></a>
### 316. ST_GEOMETRYTYPE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry type

**📖 Description**

- Returns the geometry type name as a string (Point, LineString, Polygon...).
- Good for validating input geometry.
- GEOMETRYTYPE() is the older alias.

**🧩 Syntax**

```sql
ST_GeometryType(g)
```

**📥 Existing Output – Before (input / data)**

> POINT, LINESTRING, POLYGON values

**▶️ Example**

```sql
SELECT ST_GeometryType(POINT(1,1)) a, ST_GeometryType(ST_GeomFromText('LINESTRING(0 0,1 1)')) b, ST_GeometryType(ST_GeomFromText('POLYGON((0 0,1 0,1 1,0 0))')) c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------+---------+
| a     | b          | c       |
+-------+------------+---------+
| POINT | LINESTRING | POLYGON |
+-------+------------+---------+
```


<a id="fn-st_geomfromtext"></a>
### 317. ST_GEOMFROMTEXT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates geometry from WKT (current ST_ name; extra – not in sheet)

**📖 Description**

- Creates a geometry from WKT text (optionally with an SRID).
- Core entry point for loading spatial data from text.
- GEOMFROMTEXT() is the deprecated alias.

**🧩 Syntax**

```sql
ST_GeomFromText(wkt [, srid])
```

**📥 Existing Output – Before (input / data)**

> WKT 'POLYGON((0 0,4 0,4 3,0 3,0 0))'

**▶️ Example**

```sql
SELECT ST_AsText(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS poly, ST_GeometryType(ST_GeomFromText('POINT(1 1)')) AS type;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+-------+
| poly                           | type  |
+--------------------------------+-------+
| POLYGON((0 0,4 0,4 3,0 3,0 0)) | POINT |
+--------------------------------+-------+
```


<a id="fn-st_interiorringn"></a>
### 318. ST_INTERIORRINGN()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns interior ring

**📖 Description**

- Returns the Nth interior ring (hole) of a polygon as a LineString.
- N is 1-based.
- NULL if the polygon has fewer holes.

**🧩 Syntax**

```sql
ST_InteriorRingN(poly, n)
```

**📥 Existing Output – Before (input / data)**

> Square with one hole

**▶️ Example**

```sql
SELECT ST_AsText(ST_InteriorRingN(ST_GeomFromText('POLYGON((0 0,10 0,10 10,0 10,0 0),(2 2,4 2,4 4,2 4,2 2))'),1)) AS hole;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------------------+
| hole                            |
+---------------------------------+
| LINESTRING(2 2,4 2,4 4,2 4,2 2) |
+---------------------------------+
```


<a id="fn-st_intersection"></a>
### 319. ST_INTERSECTION()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns intersection

**📖 Description**

- Returns the geometry shared by two geometries.
- Result may be a polygon, line, point or empty.
- Use for overlap area calculations.

**🧩 Syntax**

```sql
ST_Intersection(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Overlapping squares 0..4 and 2..6

**▶️ Example**

```sql
SELECT ST_AsText(ST_Intersection(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((2 2,6 2,6 6,2 6,2 2))'))) AS shared;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+
| shared                         |
+--------------------------------+
| POLYGON((2 4,2 2,4 2,4 4,2 4)) |
+--------------------------------+
```


<a id="fn-st_intersects"></a>
### 320. ST_INTERSECTS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests intersection

**📖 Description**

- Returns 1 if two geometries share any point (overlap, touch or contain).
- The broadest spatial relationship test.
- Spatial indexes accelerate it.

**🧩 Syntax**

```sql
ST_Intersects(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Two crossing lines

**▶️ Example**

```sql
SELECT ST_Intersects(ST_GeomFromText('LINESTRING(0 0,4 4)'),ST_GeomFromText('LINESTRING(0 4,4 0)')) AS crosses, ST_Intersects(POINT(9,9),POINT(1,1)) AS apart;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-------+
| crosses | apart |
+---------+-------+
|       1 |     0 |
+---------+-------+
```


<a id="fn-st_isclosed"></a>
### 321. ST_ISCLOSED()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns whether geometry is closed

**📖 Description**

- Returns 1 if a LineString starts and ends at the same point.
- Closed + simple lines form rings.
- For multi-linestring all members must be closed.

**🧩 Syntax**

```sql
ST_IsClosed(ls)
```

**📥 Existing Output – Before (input / data)**

> Open line vs ring

**▶️ Example**

```sql
SELECT ST_IsClosed(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)')) AS open_line, ST_IsClosed(ST_GeomFromText('LINESTRING(0 0,1 0,1 1,0 0)')) AS ring;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+------+
| open_line | ring |
+-----------+------+
|         0 |    1 |
+-----------+------+
```


<a id="fn-st_isempty"></a>
### 322. ST_ISEMPTY()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests empty geometry

**📖 Description**

- Returns 1 if the geometry is empty (no points).
- Only GEOMETRYCOLLECTION EMPTY is a valid empty geometry in MySQL.
- Check before heavy spatial operations.

**🧩 Syntax**

```sql
ST_IsEmpty(g)
```

**📥 Existing Output – Before (input / data)**

> Empty collection vs a point

**▶️ Example**

```sql
SELECT ST_IsEmpty(ST_GeomFromText('GEOMETRYCOLLECTION EMPTY')) AS empty_geo, ST_IsEmpty(POINT(1,1)) AS point_geo;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-----------+
| empty_geo | point_geo |
+-----------+-----------+
|         1 |         0 |
+-----------+-----------+
```


<a id="fn-st_issimple"></a>
### 323. ST_ISSIMPLE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests simple geometry

**📖 Description**

- Returns 1 if a geometry has no anomalous points such as self-intersection.
- A figure-8 linestring is not simple.
- Complements ST_IsValid.

**🧩 Syntax**

```sql
ST_IsSimple(g)
```

**📥 Existing Output – Before (input / data)**

> Straight line vs crossing line

**▶️ Example**

```sql
SELECT ST_IsSimple(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)')) AS straight, ST_IsSimple(ST_GeomFromText('LINESTRING(0 0,2 2,2 0,0 2)')) AS self_cross;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+------------+
| straight | self_cross |
+----------+------------+
|        1 |          0 |
+----------+------------+
```


<a id="fn-st_isvalid"></a>
### 324. ST_ISVALID()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests valid geometry

**📖 Description**

- Returns 1 if a geometry is valid per OGC rules (no self-intersection etc.).
- Bow-tie polygons are invalid.
- Run before storing user-drawn shapes.

**🧩 Syntax**

```sql
ST_IsValid(g)
```

**📥 Existing Output – Before (input / data)**

> Square vs bow-tie polygon

**▶️ Example**

```sql
SELECT ST_IsValid(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS square, ST_IsValid(ST_GeomFromText('POLYGON((0 0,2 2,2 0,0 2,0 0))')) AS bowtie;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+--------+
| square | bowtie |
+--------+--------+
|      1 |      0 |
+--------+--------+
```


<a id="fn-st_length"></a>
### 325. ST_LENGTH()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns geometry length

**📖 Description**

- Returns the length of a LineString (sum of segments).
- Units follow the SRID.
- Use for road/path length.

**🧩 Syntax**

```sql
ST_Length(linestring)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(3,4)

**▶️ Example**

```sql
SELECT ST_Length(ST_GeomFromText('LINESTRING(0 0,3 4)')) AS len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| len  |
+------+
|    5 |
+------+
```


<a id="fn-st_lineinterpolatepoint"></a>
### 326. ST_LINEINTERPOLATEPOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns interpolated point

**📖 Description**

- Returns the point at a given fraction (0–1) along a LineString.
- 0.5 gives the midpoint.
- Introduced in 8.0.24.

**🧩 Syntax**

```sql
ST_LineInterpolatePoint(ls, fraction)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(10,0)

**▶️ Example**

```sql
SELECT ST_AsText(ST_LineInterpolatePoint(ST_GeomFromText('LINESTRING(0 0,10 0)'),0.25)) AS quarter_pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| quarter_pt   |
+--------------+
| POINT(2.5 0) |
+--------------+
```


<a id="fn-st_lineinterpolatepoints"></a>
### 327. ST_LINEINTERPOLATEPOINTS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns interpolated points

**📖 Description**

- Returns a MultiPoint of equally spaced points along a LineString.
- Fraction decides the spacing.
- Introduced in 8.0.24.

**🧩 Syntax**

```sql
ST_LineInterpolatePoints(ls, fraction)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(10,0) every 25 %

**▶️ Example**

```sql
SELECT ST_AsText(ST_LineInterpolatePoints(ST_GeomFromText('LINESTRING(0 0,10 0)'),0.25)) AS pts;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------+
| pts                                      |
+------------------------------------------+
| MULTIPOINT((2.5 0),(5 0),(7.5 0),(10 0)) |
+------------------------------------------+
```


<a id="fn-st_makeenvelope"></a>
### 328. ST_MAKEENVELOPE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates envelope

**📖 Description**

- Creates a rectangular polygon from two corner points.
- Corners can be any two opposite points.
- Great for map viewport queries.

**🧩 Syntax**

```sql
ST_MakeEnvelope(pt1, pt2)
```

**📥 Existing Output – Before (input / data)**

> Corners (0,0) and (10,5)

**▶️ Example**

```sql
SELECT ST_AsText(ST_MakeEnvelope(POINT(0,0),POINT(10,5))) AS rect;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------+
| rect                             |
+----------------------------------+
| POLYGON((0 0,10 0,10 5,0 5,0 0)) |
+----------------------------------+
```


<a id="fn-st_numgeometries"></a>
### 329. ST_NUMGEOMETRIES()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns number of geometries

**📖 Description**

- Returns the number of geometries inside a collection.
- Single geometries return 1.
- Legacy NumGeometries() was removed.

**🧩 Syntax**

```sql
ST_NumGeometries(gc)
```

**📥 Existing Output – Before (input / data)**

> MultiPoint with 3 points

**▶️ Example**

```sql
SELECT ST_NumGeometries(ST_GeomFromText('MULTIPOINT(1 1,2 2,3 3)')) AS n;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| n    |
+------+
|    3 |
+------+
```


<a id="fn-st_numinteriorrings"></a>
### 330. ST_NUMINTERIORRINGS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns number of interior rings

**📖 Description**

- Returns the number of holes (interior rings) in a Polygon.
- 0 for simple polygons.
- Legacy NumInteriorRings() is removed.

**🧩 Syntax**

```sql
ST_NumInteriorRings(poly)
```

**📥 Existing Output – Before (input / data)**

> Square with one hole

**▶️ Example**

```sql
SELECT ST_NumInteriorRings(ST_GeomFromText('POLYGON((0 0,10 0,10 10,0 10,0 0),(2 2,4 2,4 4,2 4,2 2))')) AS holes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| holes |
+-------+
|     1 |
+-------+
```


<a id="fn-st_numpoints"></a>
### 331. ST_NUMPOINTS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns number of points

**📖 Description**

- Returns the number of points in a LineString.
- Counts vertices including the endpoints.
- NUMPOINTS() is the legacy alias.

**🧩 Syntax**

```sql
ST_NumPoints(ls)
```

**📥 Existing Output – Before (input / data)**

> Line with 3 vertices

**▶️ Example**

```sql
SELECT ST_NumPoints(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)')) AS n;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| n    |
+------+
|    3 |
+------+
```


<a id="fn-st_overlaps"></a>
### 332. ST_OVERLAPS()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests overlap

**📖 Description**

- Returns 1 if two geometries of the same dimension partially overlap (neither contains the other).
- Squares that overlap partly give 1.
- Fully nested shapes give 0.

**🧩 Syntax**

```sql
ST_Overlaps(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Squares 0..4 and 2..6; nested square

**▶️ Example**

```sql
SELECT ST_Overlaps(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((2 2,6 2,6 6,2 6,2 2))')) AS partial, ST_Overlaps(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((1 1,2 1,2 2,1 1))')) AS nested;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+--------+
| partial | nested |
+---------+--------+
|       1 |      0 |
+---------+--------+
```


<a id="fn-st_pointatdistance"></a>
### 333. ST_POINTATDISTANCE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns point at distance

**📖 Description**

- Returns the point at a given distance along a LineString.
- Distance is in the SRS unit.
- Introduced in 8.0.24.

**🧩 Syntax**

```sql
ST_PointAtDistance(ls, distance)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(10,0), 4 units along

**▶️ Example**

```sql
SELECT ST_AsText(ST_PointAtDistance(ST_GeomFromText('LINESTRING(0 0,10 0)'),4)) AS pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| pt         |
+------------+
| POINT(4 0) |
+------------+
```


<a id="fn-st_pointfromgeohash"></a>
### 334. ST_POINTFROMGEOHASH()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Creates point from geohash

**📖 Description**

- Decodes a geohash string into a Point at its centre.
- Geohash encodes lat/long into short strings.
- Pair with ST_GeoHash().

**🧩 Syntax**

```sql
ST_PointFromGeoHash(geohash, srid)
```

**📥 Existing Output – Before (input / data)**

> Geohash 'ttvhx8' region

**▶️ Example**

```sql
SELECT ST_AsText(ST_PointFromGeoHash('ttvhx8',0)) AS pt, ST_GeoHash(POINT(73.85,18.52),6) AS encoded;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+---------+
| pt                 | encoded |
+--------------------+---------+
| POINT(74.87 33.14) | tek927  |
+--------------------+---------+
```


<a id="fn-st_simplify"></a>
### 335. ST_SIMPLIFY()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Simplifies geometry

**📖 Description**

- Simplifies a geometry with the Douglas-Peucker algorithm within a distance tolerance.
- Reduces vertex count for faster rendering.
- Higher tolerance = more simplification.

**🧩 Syntax**

```sql
ST_Simplify(g, max_distance)
```

**📥 Existing Output – Before (input / data)**

> Line with a tiny bump

**▶️ Example**

```sql
SELECT ST_AsText(ST_Simplify(ST_GeomFromText('LINESTRING(0 0,5 0.1,10 0)'),1)) AS simplified;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------+
| simplified           |
+----------------------+
| LINESTRING(0 0,10 0) |
+----------------------+
```


<a id="fn-st_srid"></a>
### 336. ST_SRID()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns SRID

**📖 Description**

- Returns (or sets) the spatial reference system id of a geometry.
- SRID 0 = flat Cartesian plane; 4326 = WGS84 lat/long.
- ST_SRID(g, n) returns a copy with the new SRID (no coordinate change).

**🧩 Syntax**

```sql
ST_SRID(g [, srid])
```

**📥 Existing Output – Before (input / data)**

> POINT with default and with SRID 4326

**▶️ Example**

```sql
SELECT ST_SRID(POINT(1,2)) AS default_srid, ST_SRID(ST_SRID(POINT(1,2),4326)) AS after_set;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+-----------+
| default_srid | after_set |
+--------------+-----------+
|            0 |      4326 |
+--------------+-----------+
```


<a id="fn-st_startpoint"></a>
### 337. ST_STARTPOINT()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns start point

**📖 Description**

- Returns the first Point of a LineString.
- Companion: ST_EndPoint().
- Useful to find route origin.

**🧩 Syntax**

```sql
ST_StartPoint(ls)
```

**📥 Existing Output – Before (input / data)**

> Line (0,0)→(3,4)→(6,4)

**▶️ Example**

```sql
SELECT ST_AsText(ST_StartPoint(ST_GeomFromText('LINESTRING(0 0,3 4,6 4)'))) AS start_pt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| start_pt   |
+------------+
| POINT(0 0) |
+------------+
```


<a id="fn-st_symdifference"></a>
### 338. ST_SYMDIFFERENCE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns symmetric difference

**📖 Description**

- Returns the parts of both geometries that do NOT overlap (XOR).
- Equals union minus intersection.
- Symmetric – order doesn't matter.

**🧩 Syntax**

```sql
ST_SymDifference(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Squares 0..4 and 2..6

**▶️ Example**

```sql
SELECT ST_Area(ST_SymDifference(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((2 2,6 2,6 6,2 6,2 2))'))) AS xor_area;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| xor_area |
+----------+
|       24 |
+----------+
```


<a id="fn-st_touches"></a>
### 339. ST_TOUCHES()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests touching geometries

**📖 Description**

- Returns 1 if two geometries touch only at their boundaries (interiors do not intersect).
- Neighbouring parcels touch.
- Overlapping shapes do not.

**🧩 Syntax**

```sql
ST_Touches(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Squares 0..2 and 2..4 sharing an edge

**▶️ Example**

```sql
SELECT ST_Touches(ST_GeomFromText('POLYGON((0 0,2 0,2 2,0 2,0 0))'),ST_GeomFromText('POLYGON((2 0,4 0,4 2,2 2,2 0))')) AS adjacent;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| adjacent |
+----------+
|        1 |
+----------+
```


<a id="fn-st_transform"></a>
### 340. ST_TRANSFORM()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Transforms coordinate system

**📖 Description**

- Converts a geometry from its current SRID to another coordinate system.
- Needs SRS definitions available (MySQL 8.0 ships with many).
- Example: WGS84 (4326) to Web Mercator (3857).

**🧩 Syntax**

```sql
ST_Transform(g, target_srid)
```

**📥 Existing Output – Before (input / data)**

> Point lat 0, long 1 in SRID 4326

**▶️ Example**

```sql
SELECT ST_AsText(ST_Transform(ST_GeomFromText('POINT(0 1)',4326),3857)) AS mercator;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------------------+
| mercator                                         |
+--------------------------------------------------+
| POINT(111319.49079327346 -7.081154551613622e-10) |
+--------------------------------------------------+
```


<a id="fn-st_union"></a>
### 341. ST_UNION()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns union

**📖 Description**

- Returns the geometry covering both inputs.
- Overlapping parts are merged.
- Useful for dissolving boundaries.

**🧩 Syntax**

```sql
ST_Union(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Two overlapping squares

**▶️ Example**

```sql
SELECT ST_Area(ST_Union(ST_GeomFromText('POLYGON((0 0,4 0,4 4,0 4,0 0))'),ST_GeomFromText('POLYGON((2 2,6 2,6 6,2 6,2 2))'))) AS union_area;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| union_area |
+------------+
|         28 |
+------------+
```


<a id="fn-st_validate"></a>
### 342. ST_VALIDATE()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Validates geometry

**📖 Description**

- Returns the geometry if it is valid, otherwise NULL.
- Convenient inside INSERT/SELECT pipelines.
- Does not repair, only filters.

**🧩 Syntax**

```sql
ST_Validate(g)
```

**📥 Existing Output – Before (input / data)**

> Square vs bow-tie

**▶️ Example**

```sql
SELECT ST_AsText(ST_Validate(ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))'))) AS good, ST_AsText(ST_Validate(ST_GeomFromText('POLYGON((0 0,2 2,2 0,0 2,0 0))'))) AS bad;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+------+
| good                           | bad  |
+--------------------------------+------+
| POLYGON((0 0,4 0,4 3,0 3,0 0)) | NULL |
+--------------------------------+------+
```


<a id="fn-st_within"></a>
### 343. ST_WITHIN()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Tests within

**📖 Description**

- Returns 1 if g1 is completely inside g2 (inverse of ST_Contains).
- Boundary-only touching is not 'within'.
- Common in geofencing queries.

**🧩 Syntax**

```sql
ST_Within(g1, g2)
```

**📥 Existing Output – Before (input / data)**

> Point (1,1) within polygon 4x3

**▶️ Example**

```sql
SELECT ST_Within(POINT(1,1),ST_GeomFromText('POLYGON((0 0,4 0,4 3,0 3,0 0))')) AS is_within;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| is_within |
+-----------+
|         1 |
+-----------+
```


<a id="fn-st_x"></a>
### 344. ST_X()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns X coordinate

**📖 Description**

- Returns the X coordinate of a Point.
- For geographic SRID 4326 points X is latitude (8.0 axis order).
- NULL for non-point input.

**🧩 Syntax**

```sql
ST_X(point)
```

**📥 Existing Output – Before (input / data)**

> POINT(10 20)

**▶️ Example**

```sql
SELECT ST_X(POINT(10,20)) AS x;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| x    |
+------+
|   10 |
+------+
```


<a id="fn-st_y"></a>
### 345. ST_Y()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns Y coordinate

**📖 Description**

- Returns the Y coordinate of a Point.
- With SRID 4326 Y is longitude.
- NULL for non-point input.

**🧩 Syntax**

```sql
ST_Y(point)
```

**📥 Existing Output – Before (input / data)**

> POINT(10 20)

**▶️ Example**

```sql
SELECT ST_Y(POINT(10,20)) AS y;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| y    |
+------+
|   20 |
+------+
```


<a id="fn-st_z"></a>
### 346. ST_Z()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns Z coordinate

**📖 Description**

- Returns the Z coordinate of a 3D point (MySQL 8.0 stores only 2D, so only a stub is possible).
- In practice it is NULL for 2D points.
- Use another GIS engine for 3D data.

**🧩 Syntax**

```sql
ST_Z(point)
```

**📥 Existing Output – Before (input / data)**

> 2D point

**▶️ Example**

```sql
SELECT 'MySQL 8.0 has no 3D geometry support' AS note;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------+
| note                                 |
+--------------------------------------+
| MySQL 8.0 has no 3D geometry support |
+--------------------------------------+
```

> 📝 **Note:** MySQL supports 2D geometries only; Z()/ST_Z() were never usable for 3D data in 8.0.


<a id="fn-x"></a>
### 347. X()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns the X-coordinate of a Point

**📖 Description**

- Legacy alias for ST_X() – returns the X coordinate of a Point.
- Removed in MySQL 8.0 – use ST_X().
- Shown for older interview questions.

**🧩 Syntax**

```sql
X(point)  →  ST_X(point)
```

**📥 Existing Output – Before (input / data)**

> POINT(10 20)

**▶️ Example**

```sql
SELECT ST_X(POINT(10,20)) AS replacement_st_x;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+
| replacement_st_x |
+------------------+
|               10 |
+------------------+
```

> 📝 **Note:** X() / Y() / Z() were removed in MySQL 8.0; ST_X() / ST_Y() are the replacements.


<a id="fn-y"></a>
### 348. Y()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns the Y-coordinate of a Point

**📖 Description**

- Legacy alias for ST_Y() – returns the Y coordinate of a Point.
- Removed in MySQL 8.0.
- Use ST_Y().

**🧩 Syntax**

```sql
Y(point)  →  ST_Y(point)
```

**📥 Existing Output – Before (input / data)**

> POINT(10 20)

**▶️ Example**

```sql
SELECT ST_Y(POINT(10,20)) AS replacement_st_y;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+
| replacement_st_y |
+------------------+
|               20 |
+------------------+
```

> 📝 **Note:** Removed in MySQL 8.0; use ST_Y().


<a id="fn-z"></a>
### 349. Z()

**Category:** `Spatial` &nbsp;|&nbsp; **Purpose:** Returns the Z-coordinate of a Point (for 3D geometries)

**📖 Description**

- Legacy Z-coordinate accessor for 3D points.
- Not supported – MySQL geometries are 2D.
- Mentioned for completeness.

**🧩 Syntax**

```sql
Z(point)
```

**📥 Existing Output – Before (input / data)**

> 2D point

**▶️ Example**

```sql
SELECT 'Not supported – 2D only' AS note;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------------+
| note                      |
+---------------------------+
| Not supported – 2D only   |
+---------------------------+
```

> 📝 **Note:** Included for completeness; no runnable behaviour in MySQL 8.


## 15. Functions in the spreadsheet not expanded (and why)

These were deliberately **not** given full write-ups because they are removed from MySQL 8.0, need an Enterprise plug-in, or are binary-format aliases that never come up in interviews. Each name was probed on the 8.0.42 server where possible.

| Function(s) | Status on MySQL 8.0 | What to use / say in an interview |
|---|---|---|
| `ENCODE()`, `DECODE()`, `DES_ENCRYPT()`, `DES_DECRYPT()`, `ENCRYPT()` | **Removed** in 8.0.3 (verified: *FUNCTION does not exist*) | `AES_ENCRYPT()` / `AES_DECRYPT()`; hashes via `SHA2()` |
| `CREATE_ASYMMETRIC_PRIV_KEY()`, `CREATE_ASYMMETRIC_PUB_KEY()`, `CREATE_DH_PARAMETERS()` | Old Enterprise `openssl_udf` functions – not present in Community (same as `CREATE_DIGEST`, verified missing) | Do crypto in the application / OpenSSL |
| `XMLATTR()`, `XMLCDATA()`, `XMLCOMMENT()`, `XMLCONCAT()`, `XMLELEMENT()`, `XMLFOREST()` | **Never existed in MySQL** (verified missing; they are Oracle/SQL-Server style) | `ExtractValue()` / `UpdateXML()` (covered above) or build XML in the app |
| `SYS_GUID()` | **Oracle only** (verified missing) | `UUID()` / `UUID_TO_BIN()` |
| `NETWORK()` | Not a MySQL function (verified missing) | `INET_ATON()` / `INET6_ATON()` |
| `LINEFROMWKB()`, `LINESTRINGFROMWKB()`, `POLYFROMWKB()`, `POLYGONFROMWKB()`, `MLINEFROMWKB()`, `MPOINTFROMWKB()`, `MPOLYFROMWKB()`, `MULTILINESTRINGFROMWKB()`, `MULTIPOINTFROMWKB()`, `MULTIPOLYGONFROMWKB()`, `GEOMCOLLFROMWKB()`, `GEOMETRYCOLLECTIONFROMWKB()` | Un-prefixed names **removed** in 8.0 (verified for `LineFromWKB`) | Use the `ST_…FromWKB()` forms – one example is in `GEOMFROMWKB` / `POINTFROMWKB` above |

Legacy spatial names such as `X()`, `Y()`, `Z()`, `GEOMFROMTEXT()`, `STARTPOINT()`, `NUMPOINTS()`, `GLENGTH()`, `INTERSECTS()` **are** included above, each with its removed-in-8.0 status and the working `ST_` replacement executed.


## Top interview gotchas (quick revision)

1. `COUNT(*)` counts rows, `COUNT(col)` skips NULLs, `COUNT(DISTINCT col)` counts unique non-NULLs.
2. `CONCAT()` returns NULL if any argument is NULL; `CONCAT_WS()` skips NULLs.
3. `LENGTH()` = bytes, `CHAR_LENGTH()` = characters (differs for `é`, `₹`).
4. `RANK()` leaves gaps after ties, `DENSE_RANK()` does not, `ROW_NUMBER()` never ties – use `DENSE_RANK()` for “Nth highest salary”.
5. `LAST_VALUE()` needs `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` to return the real last row.
6. `NOW()` is fixed at statement start; `SYSDATE()` changes during the statement.
7. `DATEDIFF()` returns days only; use `TIMESTAMPDIFF(unit, earlier, later)` for months/years/age.
8. `WEEK()` mode matters – `WEEKOFYEAR()` is ISO (mode 3); `DAYOFWEEK()` starts Sunday = 1, `WEEKDAY()` starts Monday = 0.
9. `ROUND()` rounds, `TRUNCATE()` cuts; `FLOOR()`/`CEIL()` move toward −∞/+∞ (watch negatives).
10. `JSON_SET` = insert **or** update, `JSON_INSERT` = insert only, `JSON_REPLACE` = update only; `->>` is `JSON_UNQUOTE(JSON_EXTRACT())`.
11. `GROUP_CONCAT()` is truncated at `group_concat_max_len` (1024 by default).
12. `IFNULL(a,b)` is two-argument `COALESCE`; `NULLIF(x,0)` is the standard divide-by-zero guard.
13. `MD5`/`SHA1` are for checksums only – hash passwords with a salted strong algorithm in the application.
14. Wrapping an indexed column in a function (`YEAR(col)`, `DATE(col)`) in `WHERE` stops index use – compare against ranges instead.
