var Client = require('node-rest-client').Client;
var api = new Client();
var config = require('../config');
const { getHeaders } = require('../utils');
const log = require('../custom-logger')('USR-ID');

var API_URL = config.REST_URL + config.VERSION;

var post = function(req, res) {
    log.error('POST_USERID');
    var locale = req.body.locale;
    const headers = getHeaders(req);
    api.post(API_URL + '/send-userid?locale=' + locale, { data: req.body, headers },
        function(data, response) {
            res.status(response.statusCode).json(data);
        }
    );
};

var router = require('express').Router();
router.route('/send-userid')
    .post(post);

module.exports = router;
