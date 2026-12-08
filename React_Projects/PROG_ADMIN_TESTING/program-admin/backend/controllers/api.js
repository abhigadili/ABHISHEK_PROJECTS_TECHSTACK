var Client = require('node-rest-client').Client;
var { Client: EsClient } = require('@elastic/elasticsearch');

var config = require('../config');
var log = require('log4js').getLogger();
var fs = require('fs');
var querystring = require('querystring');

var options = {
   mimetypes: {
       json: ["application/json", "application/json; charset=UTF-8", "application/json;charset=utf-8"]
   }
};

var api = new Client(options);

log.info('------CONFIG INFOs---------');
log.info('REST_URL', config.REST_URL);
log.info('ANALYTICS_URL', config.ANALYTICS_URL);
log.info('ENVIRONMENT', process.env.NODE_ENV || 'development');
log.info('---------------------------');

var API_URL = config.REST_URL + config.VERSION;

var ES_URL = config.ES_URL;
var ACTIVITY_LOG_ES_INDEX  = config.ACTIVITY_LOG_ES_INDEX;

var API_SECONDARY_URL = config.AH_REST_COMPATIBILITY_URL + config.VERSION;
var ANALYTICS_URL = config.ANALYTICS_URL + config.VERSION;

var elasticClient = new EsClient({
    node: ES_URL
});

function determineUrl(req) {
    if (req.url && config.ACTIVITY_HISTORY_MODE === 'Primary' && (req.url.indexOf('activityhistories') === 1 ||
     req.url.indexOf('accrualitems') === 1 || req.url.indexOf('redemptionitems') === 1)) {
        return API_SECONDARY_URL;
    }
    return API_URL;
}

function get(req, res) {
    api.get(determineUrl(req) + req.url, { headers: { 'Content-Type': 'application/json',
    Authorization: req.headers.authorization } }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.trace('Getting: ' + req.url + ' Status: ' + response.statusCode);
    });
}

function post(req, res) {

    api.post(determineUrl(req) + req.url, { data: req.body, headers: { 'Content-Type': 'application/json',
    Authorization: req.headers.authorization } }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.trace('Posting to : ' + req.url + ' Status: ' + response.statusCode + 'Data: ' + req.body);
    });
}

function logout(req, res) {
    if (config.OKTA_ENABLED) {
        log.info('LOGOUT Called');
        res.status(200).json({
            logoutRedirect: `${config.OKTA_LOGOUT_URL}`,
            postLogoutRedirect: `${config.OKTA_LOGIN_URL}`
        });    
    } else {
        api.get(API_URL + '/myaccount/logout', { headers: { 'Content-Type': 'application/json',
        Authorization: req.headers.authorization } }, function(data, response) {
            log.trace('Logging out.' + ' Status: ' + response.statusCode);
            res.status(response.statusCode).json(data);
        });
    }
}

function getLogs(opts) {
    const { idQuery, index, size } = opts || {};
    const options = {
        index: index + '*',
        body: {
            query:{
                terms: idQuery
            }
        }
    };
    if (size) {
        options.body.size = size;
    }
    return elasticClient.search(options).then((response) => {
        const {body} = response;
        if (body && body.hits && body.hits.hits) {
            return body.hits.hits.map(h => h._source);
        }
        return [];
    }).catch((err) => {
        log.error('Error while fetching logs %s', JSON.stringify(err, null, 2));
        return [];
    });
}

function getActivityLog(req, res) {
    const { id } = req.params || {};
    return getLogs({
        idQuery: {
            activityId: [id]
        },
        size: 1,
        index: ACTIVITY_LOG_ES_INDEX
    }).then((result) => {
        res.json(result[0] || {});
    });
}

var multiparty = require('multiparty');
var request = require('request');
var FormData = require('form-data');

function upload(req, res, opts) {
    var formRequestReader = new multiparty.Form();
    var org = req.params.org;
    var programName = req.query['program-name'];// jshint ignore:line
    var publish = req.query.publish;// jshint ignore: line
    // read file from request
    formRequestReader.parse(req, function(err, fields, files) {
        if (err) {
            return res.status(500).send(err);
        }
        if (!files || files.length === 0) {
            return res.status(500).send(new Error('Upload data not found.'));
        }
        var form = new FormData();
        // prepare req to api
        var file = files.file[0];
        var selective = (fields && fields.selectiveData && fields.selectiveData[0]) || '';
        var authorization = req.headers.authorization;

        form.append('file', fs.createReadStream(file.path));
        var url = ((opts && opts.url) ? opts.url : '/programs/import');
        if (org) {
            url = url + '/' + org;
        }
        if (selective) {
            form.append('selective', selective);
        }

        url += '?' + querystring.stringify(req.query);

        var options = {
            url: API_URL + url,
            headers: form.getHeaders()
        };
        options.headers.Authorization = authorization;

        form.pipe(
            request.post(
                options,
                function(err, fileUploadResponse) {
                    // Remove temp file
                    fs.unlink(file.path, function(unlinkError) {
                        if (unlinkError) {
                            log.error(unlinkError);
                        }
                        if (err) {
                            return res.status(500).send(err);
                        }
                        res.status(fileUploadResponse.statusCode)
                            .json(JSON.parse(fileUploadResponse.body));
                        log.info('Uploading : ' + req.url + ' Status: ' + fileUploadResponse.statusCode);
                    });
                }
            )
        );
    });
}

function put(req, res) {
    api.put(determineUrl(req) + req.url, { data: req.body, headers: { 'Content-Type': 'application/json',
    Authorization: req.headers.authorization } }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.trace('Editing : ' + req.url + ' Status: ' + response.statusCode + 'Data: ' + req.body);
    });
}
function patch(req, res) {
    api.patch(determineUrl(req) + req.url, { data: req.body, headers: { 'Content-Type': 'application/json',
    Authorization: req.headers.authorization } }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.trace('Editing (patching) : ' + req.url + ' Status: ' + response.statusCode + 'Data: ' + req.body);
    });
}

function del(req, res) {
    api.delete(determineUrl(req) + req.url, { data: {}, headers: { 'Content-Type': 'application/json',
    Authorization: req.headers.authorization } }, function(data, response) {
        var result = data ? data : JSON.parse(true);
        res.status(response.statusCode).json(result);
        log.trace('Editing : ' + req.url + ' Status: ' + response.statusCode);
    });
}

function analyticsGET(req, res) {
    api.get(ANALYTICS_URL + req.url, { headers: { 'Content-Type': 'application/json',
    Authorization: req.headers.authorization } }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.trace('Getting: ' + req.url + ' Status: ' + response.statusCode);
    });
}

var router = require('express').Router();

router.route('/logout')
    .get(logout);

router.route('/activity/:id/log')
    .get(getActivityLog);

router.route('/upload/:org')
    .post(upload);

router.route('/uploadRoles')
    .post((req, res) => upload(req, res, {url:'/acl/import'}));

router.route('/programs/selectiveimport/:org')
    .post((req, res) => upload(req, res, {url: '/programs/selectiveimport'}));

router.route(/\/analytics.*/).get(analyticsGET);

router.route(/\/(.*?)/)
    .get(get)
    .post(post)
    .put(put)
    .patch(patch)
    .delete(del);

module.exports = router;
