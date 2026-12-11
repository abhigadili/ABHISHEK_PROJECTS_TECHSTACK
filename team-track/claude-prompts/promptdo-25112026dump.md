# Claude Code Prompt – Complete MySQL Database Backup and Migration

I have multiple databases in MySQL running on my Ubuntu machine. I want to export all databases, including their complete SQL scripts and existing data, so that I can migrate and execute them on another machine.

Please inspect my existing MySQL environment and perform the following two tasks.

## Task 1: Generate Individual Database Backup Scripts

1. Identify all databases available in my MySQL server.
2. Exclude MySQL system databases such as `information_schema`, `performance_schema`, `mysql`, and `sys` from the regular application database exports.
3. For each application database, generate a separate `.sql` file.
4. Each database-level SQL file must include everything required to recreate that database on another machine:
   - Database creation statements.
   - Table creation scripts and structures.
   - All existing table records/data.
   - Primary keys and foreign keys.
   - Indexes and constraints.
   - Auto-increment configurations.
   - Views.
   - Stored procedures.
   - Stored functions.
   - Triggers.
   - Events.
   - Other applicable database objects.
5. Ensure that each SQL file can independently recreate its corresponding database when executed on a compatible MySQL server.
6. Preserve relationships between tables and existing data.
7. Do not modify, delete, or alter anything in the original databases.

## Task 2: Generate One Consolidated SQL File

In addition to individual database exports, generate one consolidated SQL file containing all application databases.

Requirements:
1. Include all database creation statements.
2. Include all table structures and existing records.
3. Include views, procedures, functions, triggers, events and other applicable objects.
4. Maintain appropriate database creation and selection statements.
5. Ensure the execution order handles database dependencies and object dependencies appropriately.
6. The consolidated SQL file should recreate all application databases when executed on another compatible MySQL server.
7. Avoid duplicate or conflicting database definitions.

## Output Directory Structure

Create the following directory structure inside my Ubuntu home directory:

```text
~/mysql-migration-backup/
│
├── individual-databases/
│   ├── Database1.sql
│   ├── Database2.sql
│   ├── Database3.sql
│   └── ...
│
├── consolidated/
│   └── all_databases.sql
│
├── documentation/
│   ├── database-inventory.md
│   ├── backup-details.md
│   ├── restore-instructions.md
│   └── migration-checklist.md
│
└── logs/
    └── backup-execution.log
```

## Additional Requirements

### Database Inventory
- Generate a list of all discovered databases.
- Record the database name, number of tables, views, procedures, functions, triggers and events wherever accessible.
- Identify empty databases and databases containing data.

### MySQL Compatibility
- Identify the current MySQL server version.
- Document the source MySQL version.
- Mention any version compatibility considerations for restoring on another machine.
- Avoid using version-specific features unnecessarily.
- Preserve character sets and collations.

### User Accounts and Permissions
- Identify database users and their applicable privileges.
- Generate separate documentation or SQL scripts for recreating required users, roles and grants.
- Do not blindly export or overwrite MySQL system databases.
- Never expose passwords in documentation or execution logs.
- Do not migrate system accounts or privileged accounts without explicitly identifying them.

### Backup Validation
- Verify that every discovered application database has an individual SQL backup.
- Verify that the consolidated SQL file contains all discovered application databases.
- Check that backup files are not empty.
- Check SQL dump command exit codes.
- Capture failures and warnings in the execution log.
- Report databases or database objects that could not be exported.
- Where feasible, validate the generated SQL files using an isolated temporary MySQL instance without affecting the original databases.

### Safety Requirements
- Do not modify the original databases.
- Do not drop, truncate, update or delete any original tables or records.
- Do not change MySQL configurations without permission.
- Do not overwrite existing backup files without confirmation.
- Do not print credentials or passwords.
- Ask for MySQL credentials securely if required.
- If a database export fails, continue exporting the remaining databases and report the failure.

## Final Execution Summary

After completing both tasks, provide a summary containing:

1. Total number of databases discovered.
2. Total number of databases successfully exported individually.
3. Total number of databases included in the consolidated SQL file.
4. Total number of individual SQL backup files generated.
5. Consolidated SQL file location.
6. Individual database backup directory.
7. Any failed exports or skipped database objects.
8. MySQL source version and compatibility notes.
9. Instructions to restore individual databases.
10. Instructions to restore all databases using the consolidated SQL file.

**Expected Result:** I should be able to copy the entire `mysql-migration-backup` directory to another Ubuntu machine, install a compatible MySQL Server, and restore either an individual database or all application databases using the generated SQL files.

Please perform the actual backup operations, generate all requested files and documentation, and verify the results. Do not just provide sample scripts or theoretical instructions.
