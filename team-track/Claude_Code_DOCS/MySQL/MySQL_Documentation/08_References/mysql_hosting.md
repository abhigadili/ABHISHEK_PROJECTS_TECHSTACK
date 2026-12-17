# MySQL Hosting

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-hosting/ |
| **Category** | MySQL Hosting |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview

This page gives advice on picking a hosting service for MySQL.

- A MySQL server installed locally on your own computer is enough for learning and practice.
- Once serious development begins and other developers are involved, a remote, dedicated MySQL server is
  usually needed so the whole team can reach it from anywhere with an internet connection.
- Many hosting companies sell MySQL hosting plans. Beyond the usual factors (MySQL version, server uptime,
  backups, bandwidth and storage), the source recommends weighing the following.

## What to look for in a MySQL hosting provider

- **"Unlimited" MySQL databases with unlimited storage** – lets you grow and add databases without extra
  charges. Compare a good number of providers carefully before choosing.
- **Database client management tools** – you will use these constantly, so they should be intuitive for both
  DBAs and developers. Most hosts provide phpMyAdmin by default: free, web-based software for running queries,
  backing up data, uploading data and similar tasks. Make sure your chosen host offers it.
- **Secure connection to the MySQL server** – for sensitive data, ask the provider for a secure shell (SSH)
  tunnel to the server.

## Key takeaways

- Local MySQL is fine for learning; team development generally calls for a remote, dedicated server.
- Check storage/database limits, the management tools on offer (especially phpMyAdmin) and secure (SSH)
  access when choosing a host.
