# Install MySQL on Ubuntu

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/install-mysql-ubuntu/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | none |
| **MySQL version notes** | MySQL 8.0 on Ubuntu 22.0 (codename "jammy", as written in the source) |

## Overview
A step-by-step guide to installing **MySQL 8.0 on Ubuntu 22 (jammy)** with `apt`, setting the `root` password and
securing the server. You need root or `sudo` privileges on the machine before starting.

## Step 1: Update the APT package list
Refresh the package index so `apt` knows about the latest available packages:

```bash
sudo apt update
```

## Step 2: Install MySQL Server
```bash
sudo apt install mysql-server
```

## Step 3: Enable the MySQL service to start on reboot
```bash
sudo systemctl enable mysql.service
```

## Step 4: Start the MySQL service
```bash
sudo systemctl start mysql.service
```

## Step 5: Check the service status
```bash
systemctl status mysql.service
```
Press `q` to leave the status display.

## Step 6: Log in and change the root password
1. Log in to the server:

   ```bash
   sudo mysql
   ```
   This opens the mysql command line:

   ```sql
   mysql>
   ```

2. Change the `root` account's password:

   ```sql
   ALTER USER root@localhost 
   IDENTIFIED WITH mysql_native_password  
   BY '<YOUR_PASSWORD>';
   ```
   Keep the password somewhere secure; you will need it to log in later.

3. Leave the server:

   ```sql
   exit
   ```

4. Log in again using the new password:

   ```bash
   mysql -u root -p
   ```
   Enter the password you just set at the prompt:

   ```text
   Enter password:
   ```
   With the correct password you reach the prompt:

   ```sql
   mysql>
   ```

5. Exit the client before continuing:

   ```sql
   exit
   ```

## Step 7: Secure the MySQL installation
```bash
sudo mysql_secure_installation
```
You are asked for the `root` password; after entering it correctly you answer a series of security questions with
`Y` or `N`.

## Key takeaways
- Install with `sudo apt update` and `sudo apt install mysql-server`, then enable, start and check
  `mysql.service`.
- Use `sudo mysql` to get in initially, set the `root` password with `ALTER USER ... IDENTIFIED WITH
  mysql_native_password BY ...`, and verify with `mysql -u root -p`.
- Finish by running `sudo mysql_secure_installation`.

## Additional explanation (not from source)
- On Ubuntu, `root@localhost` initially authenticates via the operating-system user (`auth_socket`), which is why
  `sudo mysql` works without a password until you change the authentication method.
