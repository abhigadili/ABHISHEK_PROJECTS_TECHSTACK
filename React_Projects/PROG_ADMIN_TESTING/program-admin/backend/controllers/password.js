var Client = require('node-rest-client').Client;
var api = new Client();
var config = require('../config');
var log = require('log4js').getLogger();

var get = function(req, res) {
    log.trace('GET-RESET');
    res.render('password');
};

var API_URL = config.REST_URL + config.VERSION;

var post = function(req, res) {
    log.trace('POST-RESET');    
    var locale = req.body.locale;
    api.post(API_URL + '/reset-password?locale=' + locale, { data: req.body, headers: { 'Content-Type': 'application/json' } },
        function(data, response) {
            res.status(response.statusCode).json(data);
        }
    );
};

var router = require('express').Router();
router.route('/reset-password')
    .get(get)
    .post(post);

module.exports = router;
