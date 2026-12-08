var Client = require('node-rest-client').Client;
var api = new Client();
var config = require('../config');
const { getHeaders } = require('../utils');
const log = require('../custom-logger')('PWD');

var API_URL = config.REST_URL + config.VERSION;

var post = function(req, res) {
    log.trace('POST-RESET');
    var locale = req.body.locale || 'en';
    const headers = getHeaders(req);
    api.post(API_URL + '/reset-password?client='+req.query.client+'&locale=' + locale, { data: req.body, headers },
        function(data, response) {
            res.status(response.statusCode).json(data);
        }
    );
};

var router = require('express').Router();
router.route('/reset-password')
    .post(post);

module.exports = router;
