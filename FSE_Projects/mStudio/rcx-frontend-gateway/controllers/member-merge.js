var Client = require('node-rest-client').Client;
var api = new Client();
var config = require('../config');
const log = require('../custom-logger')('MMBR-MRG');

var API_URL = config.PROXY_URL;

var post = function(req, res) {
    log.trace('POST_MEMBERMERGE');
    var locale = req.body.locale;
    api.post(API_URL + '/rcx/voc?locale=' + locale, { data: req.body, headers: { 'Content-Type': 'application/json' } },
        function(data, response) {
            res.status(response.statusCode).json(data);
        }
    );
};

var router = require('express').Router();
router.route('/member-merge')
    .post(post);

module.exports = router;
