#!/usr/bin/env python3
"""Generates grafana/dashboards/ecomjs-logs.json (LOGS ONLY: every panel queries the Elasticsearch log index, no metrics system)."""
import json, pathlib
DS = {"type": "elasticsearch", "uid": "ecomjs-logs"}
def ts(id_, title, x, y, w, h, query, group, stack=True):
    return {"id": id_, "type": "timeseries", "title": title, "datasource": DS, "gridPos": {"x": x, "y": y, "w": w, "h": h},
            "fieldConfig": {"defaults": {"custom": {"drawStyle": "bars", "fillOpacity": 70, "stacking": {"mode": "normal" if stack else "none"}}}, "overrides": []},
            "targets": [{"refId": "A", "datasource": DS, "query": query, "metrics": [{"id": "1", "type": "count"}], "bucketAggs": [
                {"id": "3", "type": "terms", "field": group, "settings": {"size": "8", "order": "desc", "orderBy": "_count", "min_doc_count": "1"}},
                {"id": "2", "type": "date_histogram", "field": "@timestamp", "settings": {"interval": "auto", "min_doc_count": "0"}}], "timeField": "@timestamp"}]}
def stat(id_, title, x, query, color):
    return {"id": id_, "type": "stat", "title": title, "datasource": DS, "gridPos": {"x": x, "y": 0, "w": 6, "h": 4},
            "fieldConfig": {"defaults": {"color": {"mode": "fixed", "fixedColor": color}}, "overrides": []}, "options": {"reduceOptions": {"calcs": ["sum"]}, "colorMode": "background"},
            "targets": [{"refId": "A", "datasource": DS, "query": query, "metrics": [{"id": "1", "type": "count"}], "bucketAggs": [{"id": "2", "type": "date_histogram", "field": "@timestamp", "settings": {"interval": "auto"}}], "timeField": "@timestamp"}]}
def table(id_, title, x, y, w, h, query, fields):
    return {"id": id_, "type": "table", "title": title, "datasource": DS, "gridPos": {"x": x, "y": y, "w": w, "h": h},
            "targets": [{"refId": "A", "datasource": DS, "query": query, "metrics": [{"id": "1", "type": "count"}], "timeField": "@timestamp",
                         "bucketAggs": [{"id": str(i + 2), "type": "terms", "field": f, "settings": {"size": "10", "order": "desc", "orderBy": "_count", "min_doc_count": "1"}} for i, f in enumerate(fields)]}],
            "transformations": [{"id": "organize", "options": {}}]}
panels = [
    stat(1, "Log events", 0, "*", "blue"), stat(2, "Failure events", 6, 'event.outcome:"failure"', "orange"), stat(3, "HTTP 5xx", 12, 'event.category:"http" AND http.status:>=500', "red"), stat(4, "Browser errors (web-ui)", 18, 'service:"web-ui" AND level:"error"', "purple"),
    ts(5, "Log volume by level", 0, 4, 12, 8, "*", "level"), ts(6, "Events per service", 12, 4, 12, 8, "*", "service"),
    ts(7, "Failures by category", 0, 12, 12, 8, 'event.outcome:"failure"', "event.category"), ts(8, "HTTP status codes", 12, 12, 12, 8, 'event.category:"http"', "http.status"),
    table(9, "Top failures (category, action, service)", 0, 20, 12, 8, 'event.outcome:"failure"', ["event.category", "event.action", "service"]), table(10, "Order saga activity", 12, 20, 12, 8, 'event.category:"saga"', ["event.action", "event.outcome"]),
    {"id": 11, "type": "logs", "title": "Recent failures and errors", "datasource": DS, "gridPos": {"x": 0, "y": 28, "w": 24, "h": 10}, "options": {"showTime": True, "wrapLogMessage": True, "sortOrder": "Descending", "enableLogDetails": True},
     "targets": [{"refId": "A", "datasource": DS, "query": 'event.outcome:"failure" OR level:"error"', "metrics": [{"id": "1", "type": "logs", "settings": {"limit": "100"}}], "bucketAggs": [], "timeField": "@timestamp"}]},
    {"id": 12, "type": "logs", "title": "All logs", "datasource": DS, "gridPos": {"x": 0, "y": 38, "w": 24, "h": 12}, "options": {"showTime": True, "wrapLogMessage": True, "sortOrder": "Descending", "enableLogDetails": True},
     "targets": [{"refId": "A", "datasource": DS, "query": "", "metrics": [{"id": "1", "type": "logs", "settings": {"limit": "200"}}], "bucketAggs": [], "timeField": "@timestamp"}]},
]
d = {"uid": "ecomjs-logs", "title": "E-Commerce Node - Logs", "tags": ["ecomjs", "logs"], "timezone": "browser", "schemaVersion": 39, "version": 1, "refresh": "30s", "time": {"from": "now-6h", "to": "now"}, "panels": panels, "templating": {"list": []}, "editable": True}
out = pathlib.Path(__file__).parent / "dashboards" / "ecomjs-logs.json"; out.write_text(json.dumps(d, indent=1)); print("wrote", out)
