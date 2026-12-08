import json
import sys

topic = sys.argv[1]
destinations = json.load(sys.stdin)
for dest in destinations:
    if dest["topics"][0] == topic:
        print(dest["id"])
        break
