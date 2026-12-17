# Install MySQL CentOS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/install-mysql-centos/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | none |
| **MySQL version notes** | MySQL 8 (8.0) Community Server on CentOS 7 |

## Overview
A step-by-step guide to installing **MySQL 8 on CentOS 7** using the official MySQL Yum repository, securing the
installation, and logging in.

## Step 1: Add the MySQL Yum repository
Register the official MySQL repository with the system package manager (`yum`):

```bash
sudo rpm -Uvh https://repo.mysql.com/mysql80-community-release-el7-3.noarch.rpm
```

## Step 2: Import the official MySQL GPG key
```bash
sudo rpm --import https://repo.mysql.com/RPM-GPG-KEY-mysql
```

## Step 3: Install MySQL 8 Community Server
```bash
sudo yum install mysql-server
```

## Step 4: Start the MySQL service
Start the service now and enable it to start on every boot:

```bash
sudo systemctl start mysqld
sudo systemctl enable mysqld
```

## Step 5: Show the root user's temporary password
**Version note:** with MySQL 8.0, the `root` account receives a temporary password at install time. Read it from the
log:

```bash
sudo grep 'temporary password' /var/log/mysqld.log | awk '{print $NF}'
```
**Output:**
```text
Kq%<ul_0M*O0
```
Your temporary password will differ. You need it in the next step to set a new `root` password.

## Step 6: Run mysql_secure_installation
```bash
mysql_secure_installation
```
It first asks for the current `root` password:

```text
Enter password for user root:
```

Enter the temporary password and press `Enter`. Because it has expired, you are asked for a new one:

```text
The existing password for the user account root has expired. Please set a new password.

New password:
Re-enter new password:
```

Type the new `root` password twice. A series of questions follows; answering yes (`y`) to each is recommended:

```text
Remove anonymous users? (Press y|Y for Yes, any other key for No) : y

Disallow root login remotely? (Press y|Y for Yes, any other key for No) : y

Remove test database and access to it? (Press y|Y for Yes, any other key for No) : y

Reload privilege tables now? (Press y|Y for Yes, any other key for No) : y
```

## Step 7: Connect to MySQL
```bash
mysql -u root -p
```
Type the `root` password at the prompt and press `Enter`:

```text
Enter password:
```

You then get the `mysql` prompt:

```sql
mysql>
```

List the databases on the server:

```sql
mysql> show databases;
```
**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
4 rows in set (0.05 sec)
```

## Key takeaways
- Add the MySQL Yum repo and GPG key, install `mysql-server`, then start and enable `mysqld`.
- Find the temporary `root` password in `/var/log/mysqld.log`, and replace it via `mysql_secure_installation`.
- Connect with `mysql -u root -p` and check with `SHOW DATABASES`.
