Read the content from Documents/All_FILES_After_06062026/Hookdeck_Outpost folder, and Example 4 16 steps process.

while running Step 2 of 16 — We need to bring up the local outpost techstack step, while docker compose(docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml up -d), RabbitMQ docker instance is showing failure which is below
  	
  	
  	
  	 ✔ Container outpost-example-postgres-1  Healthy                                                                                                                                                              3.0s 
 ✔ Container outpost-example-redis-1     Running                                                                                                                                                              0.0s 
 ✘ Container outpost-example-rabbitmq-1  Error                                                                                                                                                               78.0s 
 ✔ Container outpost-example-migrate-1   Created                                                                                                                                                              0.0s 
 ✔ Container outpost-example-delivery-1  Recreated                                                                                                                                                            0.3s 
 ✔ Container outpost-example-log-1       Recreated                                                                                                                                                            0.4s 
 ✔ Container outpost-example-api-1       Created                                                                                                                                                              0.0s 
dependency failed to start: container outpost-example-rabbitmq-1 is unhealthy

