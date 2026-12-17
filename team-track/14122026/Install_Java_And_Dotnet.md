#   Install Java 11 and 21 versions

sudo apt update
sudo apt install openjdk-11-jdk openjdk-21-jdk -y

# Check Installed Java and Javac versions

java -version
javac -version

# Check Current Java Installed Paths

readlink -f $(which java)

(or)

echo $JAVA_HOME

# Output like below

/usr/lib/jvm/java-11-openjdk-amd64/bin/java


#   If we want to change or switch the java versions, we can Type Number and enter post below command.

sudo update-alternatives --config javac


# Configure JAVA_HOME
Add the following function to ~/.bashrc:

**Switch Java versions**
setjava11() {
    export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64
    export PATH=$JAVA_HOME/bin:$PATH
    echo "Switched to Java 11"
}

setjava21() {
    export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
    export PATH=$JAVA_HOME/bin:$PATH
    echo "Switched to Java 21"
}

**We need to apply the change for the above code**

source ~/.bashrc

**Now you can switch versions easily:**
setjava11
setjava21

**Check Current Java Installed Path post the above bashrc change**

echo $JAVA_HOME



**Recommended setup**
For Java development and Spring Boot microservices:

--------------------------------------------
Component	    Recommended version
--------------------------------------------
Ubuntu	        24.04 LTS
Java	        OpenJDK 21
Build tool	    Maven / Gradle
IDE	            VS Code / IntelliJ IDEA
Framework	    Spring Boot

**Useful Java commands**
--------------------------------------------------------------------------------------
Command	                                        Purpose
--------------------------------------------------------------------------------------
java -version	                                Check Java runtime version
javac -version	                                Check Java compiler version
which java	                                    Find Java executable
echo $JAVA_HOME	                                Check JAVA_HOME
update-alternatives --list java	                List installed Java versions
sudo apt list --installed \| grep openjdk	    List installed OpenJDK packages



