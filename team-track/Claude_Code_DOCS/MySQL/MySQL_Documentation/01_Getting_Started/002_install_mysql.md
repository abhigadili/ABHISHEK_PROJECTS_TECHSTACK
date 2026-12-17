# Install MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/install-mysql/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | none |
| **MySQL version notes** | Walkthrough uses MySQL Installer 8.0.34 (MySQL Server / Workbench / Shell 8.0.34, x64) on Windows |

## Overview
This tutorial walks through installing MySQL Server and its companion tools on **Windows** with the
**MySQL Installer**, so that you end up with a working server for practice.

For other operating systems the source points to separate tutorials:
- Install MySQL 8 on CentOS 7 (see `006_install_mysql_centos.md`)
- Install MySQL 8 on Ubuntu (see `007_install_mysql_ubuntu.md`)

> Every step on the source page is illustrated with installer screenshots. They are not reproduced here; each step
> below describes what the screenshot shows based on the page text.

## Download MySQL Installer
- The MySQL Installer is a wizard for Windows that can install these main products:
  - MySQL Server
  - MySQL Workbench
  - MySQL Shell
  - MySQL Documentation
  - All available connectors
- Download it from: http://dev.mysql.com/downloads/installer/
- The tutorial uses **MySQL Installer 8.0.34** to install MySQL Server plus MySQL Workbench and MySQL Shell.

## Install MySQL Server and related products with MySQL Installer
Double-click the downloaded installer file, then go through the steps below.

### Step 1: Choose a setup type
Pick the setup type that matches your needs. For following the tutorials, choose the last option, **Custom**.
(Screenshot: the setup-type selection screen.)

### Step 2: Select products
Because **Custom** was chosen, the installer lists the products you can pick. Install these three:
- **MySQL Server** - the database server itself.
- **MySQL Workbench** - a GUI client for working with the server.
- **MySQL Shell** - an interactive JavaScript, Python or SQL interface for development and administration.

To add a product, expand the tree with the **+** icon in the left pane, select the product and click the right
arrow. The product paths are:

```text
MySQL Servers > MySQL Server > MySQL Server 8.0 > MySQL Server 8.0.34 – x64
Applications > MySQL Workbench > MySQL Workbench 8.0 > MySQL Workbench 8.0.34 – X64
Applications > MySQL Shell > MySQL Shell 8.0 > MySQL Shell 8.0.34 – X64
```

Click **Next** when done. (Screenshot: product selection screen.)

### Step 3: Download the selected products
The installer downloads the chosen products, so you need a working internet connection; this can take a few
minutes. When the download finishes, click **Execute** to begin installing. (Screenshots: download progress and
completion.)

### Step 4: Install the selected products
The installer now installs the products, which may take a while. When it finishes, click **Next** to move to
Product Configuration. (Screenshots: installation progress and completion.)

### Step 5: Configure the MySQL Server
Set **Config Type** to **Development Computer**, keep the remaining options at their defaults, and click **Next**.

### Step 6: Choose an authentication method
Use the first option, strong password encryption, which is the recommended choice.

### Step 7: Enter a password for the root account
Set a secure password for `root`, the account with full administrative rights. Keep it somewhere safe - you will
need it to connect to the server later.

### Step 8: Configure MySQL Server as a Windows service
Here you can run MySQL Server as a Windows service, give the service a name, and decide whether it starts
automatically when the operating system boots.

### Step 9: Grant file permissions
Allow MySQL to access its data directory.

### Step 10: Review the configuration steps
The installer lists the configuration steps it will perform. Click **Execute** to apply them.

### Step 11: Complete the configuration
After applying the configuration, the installer shows whether the server was configured successfully. Click
**Next** to confirm and finish.

### Step 12: Complete the installation
A final window reports that installation is complete. Click **Finish** to close the installer.

## Key takeaways
- On Windows, the MySQL Installer (here 8.0.34) can install MySQL Server, MySQL Workbench and MySQL Shell in one
  guided process using the **Custom** setup type.
- Choose **Development Computer**, strong password encryption, and a secure `root` password you will remember.
- The server can be set up as a Windows service that starts with the OS.
