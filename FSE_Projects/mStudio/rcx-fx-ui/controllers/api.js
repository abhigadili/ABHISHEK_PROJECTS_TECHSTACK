var Client = require('node-rest-client').Client;
const axios = require('axios');
const cacheUtils = require('./cache-utils');
var config = require('../config');
const log = require('../custom-logger')('API');
const { getHeaders } = require('../utils');

var options = {
   mimetypes: {
       json: ["application/json", "application/json; charset=UTF-8", "application/json;charset=utf-8"]
   }
};

var api = new Client(options);
var multiparty = require('multiparty');
var FormData = require('form-data');
var fs = require('fs');
log.info('------CONFIG INFOs---------');
log.info('REST_URL', config.REST_URL);
log.info('FX_METADATA_URL', config.FX_METADATA_URL);
log.info('PROXY_URL', config.PROXY_URL);
log.info('ENVIRONMENT', process.env.NODE_ENV || 'development');
log.info('---------------------------');

var API_META_URL = config.FX_METADATA_URL + config.VERSION;
var API_CRUD_URL = config.REST_URL + config.VERSION;
const FX_ROLE_PATTERN = config.FX_ROLE_PATTERN.split(',');

function determineUrl(req) {
    let urlPaths = ['logout', 'users', 'acl/roles', 'acl/assign', 'acl/users', 'acl/revoke', 'schema/validation', 'acl/permissions', 'myaccount']
    if (urlPaths.find(u => req.url.indexOf(u) === 1)) {
        return API_CRUD_URL;
    }
    return API_META_URL;
}

function get(req, res) {
    const headers = getHeaders(req);
    api.get(determineUrl(req) + req.url, { headers }, function(data, response) {
        if (req.path === '/users') {
            if (data && Array.isArray(data)) {
                data.forEach(ele => {
                    cacheUtils.setUser(ele.login, ele._id);
                });
            } else if (typeof data === 'object' && !Array.isArray(data)) {
                cacheUtils.setUser(data.login, data._id);
            }
        }
        if (req.path === '/acl/roles') {
            data = data.filter(d => d && d.role && FX_ROLE_PATTERN.find(u => d.role.includes(u)) )
        } else if (req.url.indexOf('acl/roles/') === 1) {
            let permissions = [];
            if (data && data.permissions) {
                Object.keys(data.permissions).forEach(perm => {
                    if (FX_ROLE_PATTERN.find(u => perm.includes(u))) {
                        permissions.push({[perm]: data.permissions[[perm]] });
                    }
                });
                data = permissions;
            } else {
                data = [];
            }
        }
        res.status(response.statusCode).json(data);
        log.info('Getting: ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode);
    });
}

function validateUserFields(path, body) {
    let fields = ['email', 'login', 'role'];
    let errors = [];
    if(path === '/users'){
        fields.forEach(field => {
            if(!body[field]){
                errors.push({kind: 'required', path: field});
            }
        });
    }
    return errors;
}
async function post(req, res) {
    const headers = getHeaders(req)
    let errors = validateUserFields(req.path, req.body);
    if(errors.length){
        res.status(400).json({errors, message: 'Validation Error'});
        return;
    }
    api.post(determineUrl(req) + req.url, { data: req.body, headers }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.info('Posting to : ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode + ' Data: %o', req.body);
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
        const headers = getHeaders(req);
        api.get(determineUrl(req) + '/myaccount/logout', { headers }, function(data, response) {
            log.info('Logging out.' + ' Status: ' + response.statusCode);
            res.status(response.statusCode).json(data);
        });
    }
}

function put(req, res) {
    const headers = getHeaders(req);
    api.put(determineUrl(req) + req.url, { data: req.body, headers }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.info('Editing : ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode + ' Data: %o', req.body);
    });
}

function patch(req, res) {
    const headers = getHeaders(req);
    api.patch(determineUrl(req) + req.url, { data: req.body, headers }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.info('Editing (patching) : ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode + ' Data: %o', req.body);
    });
}

function del(req, res) {
    const headers = getHeaders(req);
    api.delete(determineUrl(req) + req.url, { data: {}, headers }, function(data, response) {
        var result = data ? data : JSON.parse(true);
        res.status(response.statusCode).json(result);
        log.info('Deleting : ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode);
    });
}


function createMultiForm(req) {
    return new Promise((resolve, reject) => {
        var formRequestReader = new multiparty.Form();
        formRequestReader.parse(req, function(err, fields, files) {
            if (err) {
                return reject(err);
            }
            return resolve({fields, files});
        });
    })
}


async function saveConnection(req, res) {
    try {
        var form = new FormData();
        var formData = await createMultiForm(req);
        var keyFile = formData?.files?.keyFile && formData.files['keyFile'][0];
        var encryptionKey = formData?.files?.encryptionKey && formData.files['encryptionKey'][0];
        var body = formData.fields?.data?.[0] || '';
        var authorization = req.headers.authorization;
        if (keyFile) {
            form.append('keyFile', fs.createReadStream(keyFile.path));
        }
        if (encryptionKey) {
            form.append('encryptionKey', fs.createReadStream(encryptionKey.path));
        }
        if (body) {
            form.append('body', body);
        }
        let url = API_META_URL + req.url;
        var options = {
            method: req.method,
            url,
            data: form,
            headers: form.getHeaders()
        };
        options.headers.Authorization = authorization;
        axios(options)
            .then((result) => {
                res.status(result.status).json(result.data);
            })
            .catch((err) => {
                log.error(err.response?.data?.message || err.message);
                res.status(err.response.status).json(err.response?.data || err);
            })
    } catch (err) {
        return res.status(500).send(err);
    }
}

async function upload(req, res) {
    try {
        var form = new FormData();
        var formData = await createMultiForm(req);
        var file = formData.files.file[0];
        var templateId = formData.fields?.templateId?.[0] || '';
        var integrationId = formData.fields?.integrationId?.[0] || '';
        var programId = formData.fields?.programId?.[0] || '';
        var overrideExistingTemplate = formData.fields?.overrideExistingTemplate?.[0] || '';

        var authorization = req.headers.authorization;
        form.append('file', fs.createReadStream(file.path), file.originalFilename);
        if (templateId) {
            form.append('templateId', templateId);
        }
        if (integrationId) {
            form.append('integrationId', integrationId);
        }
        if (programId) {
            form.append('programId', programId);
        }
        if (overrideExistingTemplate) {
            form.append('overrideExistingTemplate', overrideExistingTemplate);
        }
        let url =  API_META_URL + req.url;
        var options = {
            method: req.method,
            url,
            data: form,
            headers: form.getHeaders()
        };
        options.headers.Authorization = authorization;
        axios(options)
            .then((result) => {
                res.status(result.status).json(result.data);
            })
            .catch((err) => {
                log.error(err.response?.data?.message || err.message);
                res.status(err.response.status).json(err.response?.data || err);
            })
    } catch (err) {
        return res.status(500).send(err);
    }
}

var router = require('express').Router();
router.route('/logout')
    .get(logout);

router.route('/templates/validate')
    .post(upload);

router.route('/sftpconnections')
    .post(saveConnection);

router.route('/s3connections')
    .post(saveConnection);

router.route('/sftpconnections/:id')
    .patch(saveConnection);

router.route('/s3connections/:id')
    .patch(saveConnection);

router.route('/testconnections')
.post(saveConnection);

router.route('connections/test')
.post(saveConnection)

router.route('/templates/import')
    .post(upload);

router.route('/integrations/fileupload')
    .post(upload)

router.route(/\/(.*?)/)
    .get(get)
    .post(post)
    .put(put)
    .patch(patch)
    .delete(del);

module.exports = router;
