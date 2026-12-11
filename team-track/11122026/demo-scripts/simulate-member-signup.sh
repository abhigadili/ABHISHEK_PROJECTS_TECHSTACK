#!/bin/sh
# Pre-built demo trigger — runs RCX's actual KafkaPublisher/OutpostPublisherService
# code (already compiled, see Demo.java in this folder) to simulate a new member
# signup flowing through to Outpost. Nothing is written or compiled live.
set -e
cd "$(dirname "$0")"
CP="/home/agadili/rcx/rcx-event-publisher/target/classes:$(cat classpath.txt)"
java -cp ".:$CP" Demo
