var config = require('../config');
var router = require('express').Router();

router.get('/', function (_req, res) {
    res.status(200).send({
        MAX_CONTROL_RATE: config.MAX_CONTROL_RATE, // default to ~66 TPS
        INTEGRARTION_FILE_SIZE: config.INTEGRARTION_FILE_SIZE, // Max upload size is 100 KB
        TEMPLATE_TEST_FILE_SIZE: config.TEMPLATE_TEST_FILE_SIZE, // Max upload size is 25 MB
        OKTA_ENABLED: config.OKTA_ENABLED,
        OKTA_AUTH_URL: config.OKTA_AUTH_URL,
        OKTA_CLIENT_ID: config.OKTA_CLIENT_ID,
        OKTA_REDIRECT_URI: config.OKTA_REDIRECT_URI,
        OKTA_TOKEN_FOR_CRUD: config.OKTA_TOKEN_FOR_CRUD,
        OKTA_AUTH_SCOPE: config.OKTA_AUTH_SCOPE
    });
});

module.exports = router;
