#!/bin/bash

# Fetch Jira ticket title
# Usage: ./get-jira-ticket.sh TICKET-KEY

TICKET_KEY=$1

if [ -z "$TICKET_KEY" ]; then
  echo "Usage: $0 TICKET-KEY"
  echo "Example: $0 UIUX-921"
  exit 1
fi

# Fetch and parse ticket title
curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
  -H "Accept: application/json" \
  "https://$JIRA_HOST/rest/api/3/issue/$TICKET_KEY?fields=summary" \
  | grep -o '"summary":"[^"]*"' \
  | head -n 1 \
  | cut -d'"' -f4
