var Client = require('node-rest-client').Client;
var api = new Client();
var config = require('../config');
var log = require('log4js').getLogger();

var get = function(req, res) {
    log.error('GET_USERID');
    res.render('userid');
};

var API_URL = config.REST_URL + config.VERSION;

var post = function(req, res) {
    log.error('POST_USERID');
    var locale = req.body.locale;
    api.post(API_URL + '/send-userid?locale=' + locale, { data: req.body, headers: { 'Content-Type': 'application/json' } },
        function(data, response) {
            res.status(response.statusCode).json(data);
        }
    );
};

var router = require('express').Router();
router.route('/send-userid')
    .get(get)
    .post(post);

module.exports = router;
