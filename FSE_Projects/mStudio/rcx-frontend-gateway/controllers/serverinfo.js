var config = require('../config');
var router = require('express').Router();

router.get('/', function (_req, res) {
    res.status(200).send({
        MAX_CONTROL_RATE: config.MAX_CONTROL_RATE, // default to ~66 TPS
        INTEGRARTION_FILE_SIZE: config.INTEGRARTION_FILE_SIZE, // Max upload size is 100 KB
        TEMPLATE_TEST_FILE_SIZE: config.TEMPLATE_TEST_FILE_SIZE, // Max upload size is 25 MB
        CP_APP: config.CP_APP,
        MEMBER_ALERT: config.MEMBER_ALERT,
        MAX_DATE_RANGE_DAYS: config.MAX_DATE_RANGE_DAYS,
        STREAKS_GRAPH_API: config.STREAKS_GRAPH_API,
        SPECIAL_FLAGS: config.SPECIAL_FLAGS,
        MCP_PLATFORM: config.MCP_PLATFORM,
        ACTIVITY_HISTORY_QUERY_LIMIT: config.ACTIVITY_HISTORY_QUERY_LIMIT,
        CSV_MAX_DATE_RANGE_DAYS: config.CSV_MAX_DATE_RANGE_DAYS,
        OKTA_ENABLED: config.OKTA_ENABLED,
        OKTA_AUTH_URL: config.OKTA_AUTH_URL,
        OKTA_CLIENT_ID: config.OKTA_CLIENT_ID,
        OKTA_REDIRECT_URI: config.OKTA_REDIRECT_URI,
        OKTA_TOKEN_FOR_CRUD: config.OKTA_TOKEN_FOR_CRUD,
        OKTA_AUTH_SCOPE: config.OKTA_AUTH_SCOPE,
        CTL_GROUPS: config.CTL_GROUPS,
        OFFERS_MAX_DATE_RANGE_DAYS: config.OFFERS_MAX_DATE_RANGE_DAYS,
        
        PROXY_URL:config.PROXY_URL,
        STREAKS_GRAPH_API: config.STREAKS_GRAPH_API,
        ACTIVITY_HISTORY_MODE: config.ACTIVITY_HISTORY_MODE,
        AH_REST_COMPATIBILITY_URL : config.AH_REST_COMPATIBILITY_URL,
        ES_URL : config.ES_URL,
        ACTIVITY_LOG_ES_INDEX : config.ACTIVITY_LOG_ES_INDEX,
        MAX_DATE_RANGE_DAYS : config.MAX_DATE_RANGE_DAYS
    });
});

module.exports = router;
