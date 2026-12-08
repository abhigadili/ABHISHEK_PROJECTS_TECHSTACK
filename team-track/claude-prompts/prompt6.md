# Read the code from path 'Documents/NextJS_Projs/cricket-universe-explorer-db', as of now the code is showing data from mock response files. what we need to do is, we need to get these things from mysql server, need to create the tables and data in mysql server, database name is 'cricket_universe'.
# I will share the credentials to connect to My SQL server.
# Additionally you have to add few functionalities like add/edit/delete for each pages like country, leagues, teams, players etc.

# So to conclude, you need to do three steps/parts. 
# First one is create all tables and data which are required to have the same functionality what we have in 'Documents/NextJS_Projs/cricket-universe-explorer-db' project, instead of having mock data in code/project level.
# Second One is, Seperate all the code which are mocking to mock data to use db data from mysql the 'cricket_universe' db. There should not be any code related to mocking responses. It should get the response from DB. Use caching mechanisms in the code too if required, use any libraries which are most useful.
# Third one, add aditional functionality which is include Add/Edit/Delete functionalities for existing list modules which are country, leagues, teams, players etc.

# Run the main agent only, do not run multiple agents at one time.
# Finally, you have to create a new md file in the same project about what are the steps you have taken to finish this, filename should cotain the current date & time.


# Perform below operations in MySQl.
# Create an individual stored procedures to list countries, leagues, teams, and players, and single stored procedure to list all players which contains teams, leagues and countries.
# Create an individual Views to list countries and leagues in one view, teams and players in another view, and single view to list all players which contains teams, leagues and countries.
# create the tables related to audit for countries, leagues, teams, and players whenever any add/edit/delete operation is performed, need to be inserted like Triggers.
# create any curesors which can be used, create a procedure to have a window functions and usage for all tables.
# create another stored procedure to have a operators, joins, Aggregate Functions, Group by, Built-in Functions, subqueries and usage for all tables.
# Create a md file to have deeper understanding of Normalization(1,2,3,BCNF, 4,5) and Denormalization with proper examples and output.

Create a Java application using JDBC simple application in Documents/Java_Projects folder which should use MySQL connection along with usage of all tables, views, stored procedures, cursors and functions.
If functions and cursors are not available, try to create in mysql db and then use them in java application.
Note, please create each file at a time, to avoid token exceeded issues, so that none of the code files are ignored in such cases.
Application should be in build condition.
create a md file about the entire process, how we have done because this should be useful to a new person/beginner.
