var Client = require('node-rest-client').Client;
var { Client: EsClient } = require('@elastic/elasticsearch');
const pm = require('./profile-adapter');
const axios = require('axios');
const isLimitAvailable = require('./limits');
var config = require('../config');
const log = require('../custom-logger')('API');
const cls = require('@lm-org/cls');
const { getHeaders, getErrorStatus, getQualifiedPolicies } = require('../utils');
const cacheUtils = require('./cache-utils');
const sftpController = require('./sftp');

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

// URL definitions for both environments
var API_META_URL = config.FX_METADATA_URL ? (config.FX_METADATA_URL + config.VERSION) : '';
var API_URL = config.REST_URL + config.VERSION;
var API_SECONDARY_URL = config.AH_REST_COMPATIBILITY_URL + config.VERSION;

// Elasticsearch configuration
var ES_URL = config.ES_URL;
var ACTIVITY_LOG_ES_INDEX = config.ACTIVITY_LOG_ES_INDEX;
var TIERHISTORY_LOG_ES_INDEX = config.TIERHISTORY_LOG_ES_INDEX;
var ACCRUALS_LOG_ES_INDEX = config.ACCRUALS_LOG_ES_INDEX;

var elasticClient = new EsClient({
  node: ES_URL
});

const FX_ROLE_PATTERN = config.FX_ROLE_PATTERN ? config.FX_ROLE_PATTERN.split(',') : [];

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
  log.info(`Fetching the elasticsearch logs using options - ${JSON.stringify(options)}`);
  return elasticClient.search(options).then((response) => {
      const {body} = response;
      if (body && body.hits && body.hits.hits) {
          return body.hits.hits.map(h => h._source);
      }
      return [];
  }).catch((err) => {
      log.error('Error while fetching logs %s', log.inspect(err));
      return [];
  });
}

function determineUrl(req) {
    if (req.headers?.['x-app-name'] === 'feedX') {
        let urlPaths = ['logout', 'users', 'acl/roles', 'acl/assign', 'acl/users', 'acl/revoke', 'schema/validation', 'acl/permissions', 'myaccount']
        if (urlPaths.find(u => req.url.indexOf(u) === 1)) {
            return API_URL;
        }
        return API_META_URL;
    }
    else {
        if (req.url && config.ACTIVITY_HISTORY_MODE === 'Primary' && (req.url.indexOf('activityhistories') === 1 ||
            req.url.indexOf('accrualitems') === 1 || req.url.indexOf('redemptionitems') === 1)) {
            return API_SECONDARY_URL;
        }
        return API_URL;
    }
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
        // FX_ROLE_PATTERN filtering (from api.js)
        if (FX_ROLE_PATTERN.length > 0) {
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
        }
        res.status(response.statusCode).json(data);
        log.info('GET: ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode);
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

function post(req, res) {
    const headers = getHeaders(req);
    req.headers = headers;
    
    // Validation from api.js
    let errors = validateUserFields(req.path, req.body);
    if(errors.length){
        res.status(400).json({errors, message: 'Validation Error'});
        return;
    }
    
    function apiPostCall() {
        api.post(determineUrl(req) + req.url, { data: req.body, headers }, function(data, response) {
            if (req.path === '/fastlink/loyaltyid' && response.statusCode === 404) {
                response.statusCode = 200;
                data = [];
            }
            if (req.path === '/myaccount/change-password') {
                log.info('POST: ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode);
            } else {
                log.info('POST: ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode + ' Data: %o', req.body);
            }            
            res.status(response.statusCode).json(data);
        });
    }
    
    // Limit checking from api2.js
    if (req.path === '/activity') {
        req.body.srcChannelType = 'MCP';
        let types = ['RP Adjustment','Comp Post','NGL Adjustment','TC Adjustment','Adjustment'];
        if (types.includes(req.body.type)) {
            return checkLimits(req)
            .then(limitAvailable => {
                if (!limitAvailable) {
                    return res.status(400).json({"errors": [{"message": "User reached limits"}]});
                }
                return apiPostCall();
            })
            .catch(err => {
                log.error(log.inspect(err));
                log.error(err);
                if (err.isAxiosError) {
                    return res.status(err.response.status || 500).json(err.response.data);
                }
                return res.status(500).json(err);
            });
        }
    }
    apiPostCall();
}

function checkLimits(req){
    var _id = cls.getUserId();
    let options = {
        policyName: 'Rewards Points',
        type: 'Purse',
        date: req.body.date,
        value: req.body.value,
        extTxnIdQuery: 'mcpAdjRcpt-',
        limitTypes: [
           'MaxCountLimit',
           'MaxValuePerMemberLimit'
        ]
    };

    let purseOptions = {
        policyName: req.body.couponCode,
        type: 'Purse',
        value: req.body.value,
        date: req.body.date,
        dateLimitType: 'day',
        extTxnIdQuery: '^mcpPointAdj-',
        key:'couponCode',
        limitTypes: [
            'MaxCountLimit',
            'MaxValuePerMemberLimit'
        ]
    };

    let adjustOptions  = {
        policyName: req.body.currencyCode,
        type: 'Purse',
        date: req.body.date,
        value: req.body.value,
        extTxnIdQuery: 'mcpAdjBal-',
        key:'currencyCode',
        limitTypes: [
            'MaxCountLimit',
            'MaxValuePerMemberLimit'
        ]
    }
    let rewardOptions = {
        policyName: req.body.couponCode,
        type: 'Reward',
        date: req.body.date ,
        value: req.body.value,
        extTxnIdQuery: '^mcpIssueComp-',
        key: 'couponCode',
        limitTypes: [
            'MaxCountLimit',
            'MaxIssueValueLimit',
            'MaxIssueValuePerMemberLimit'
        ]
    };

    /**
     * Note*:
     * - If we want to send the purse policy group name(from MCP UI), we must send it as `currencycode` and `activitytype` must be either 'RP Adjustment' or 'TC Adjustment',
     * - If we want to send the purse policy name(from MCP UI), we must send it as `couponcode` and `activitytype` must be 'Adjustment'.
     * - or we need to create a new activity type and add it in the code.
     */

    let getInfoFunc;
    let types = ['RP Adjustment','NGL Adjustment','TC Adjustment','Adjustment']
    if (types.includes(req.body.type)) {
        if(req.body.type === 'RP Adjustment' || req.body.type === 'TC Adjustment'){
            getInfoFunc = function(cb) {
                return getPurse(req, adjustOptions)
                .then(purseInfo => {
                    adjustOptions.policyId = purseInfo && purseInfo[0]._id
                    options = adjustOptions;
                    return cb();
                })
                .catch(cb);
            }
        } else if(req.body.type === 'Adjustment'){
            getInfoFunc = function(cb) {
                return getPurse(req, purseOptions)
                .then(purseInfo => {
                    purseOptions.policyId = purseInfo && purseInfo[0]._id
                    purseOptions.policyName = purseInfo && purseInfo[0].name;
                    options = purseOptions;
                    return cb();
                })
                .catch(cb);
            }
        } else if(req.body.type === 'NGL Adjustment'){
            getInfoFunc = function(cb) {
                return getPurse(req, options)
                .then(purseInfo => {
                    options.policyId = purseInfo && purseInfo[0]._id
                    return cb();
                })
                .catch(cb);
            }
        }
    } else if(req.body.type === 'Comp Post'){
        getInfoFunc = function(cb) {
            return getRewardInfo(req, rewardOptions)
            .then(rewardInfo => {
                rewardOptions.policyId = rewardInfo[0]._id;
                options = rewardOptions;
                return cb();
            })
            .catch(cb);
        }
    }
    return getInfoFunc(err => {
        if (err) {
            return Promise.reject(err);
        }
        let memPromise = Promise.resolve();
        if(req.body.memberID){
            options.memberId = req.body.memberID
        } else {
            memPromise = getMemberInfo(req);
        }
        return memPromise.then(members => {
            if (members && members.length) {
                options.memberId = members[0]._id;
            }
            options.userId = _id;
            return isLimitAvailable(options, req);
        });
    });
}

function getMemberInfo(req) {
    const headers = req.headers;
    let url = API_URL+`/members/findByLoyaltyId?query={"loyaltyId":"${req.body.loyaltyID}"}`;
    log.info(`GET /members/findByLoyaltyId?query={"loyaltyId":"${req.body.loyaltyID}"}`);
    return new Promise((resolve, reject) => {
        api.get(url,{ headers },function(data, response) {
            log.info(`GET /members/findByLoyaltyId?query={"loyaltyId":"${req.body.loyaltyID}"} Status: ${response.statusCode}`);
            return resolve(data);
        })
    });
}

function getRewardInfo(req, options) {
    const headers = req.headers;
    let url = API_URL+`/rewardPolicies?query={"name":"${options.policyName}"}`;
    log.info(`GET /rewardPolicies?query={"name":"${options.policyName}"}`);
    return new Promise((resolve, reject) => {
        api.get(url,{ headers },function(data, response) {
            log.info(`GET /rewardPolicies?query={"name":"${options.policyName}"} Status: ${response.statusCode}`);
            return resolve(data);
        })
    });
}

function getPurse(req, options) {
    const headers = req.headers;
    let query = {
        $or: [
            {
                name: options.policyName
            },
            {
                group: options.policyName
            }
        ]
    };
    let url = API_URL+`/pursePolicies?query=${JSON.stringify(query)}`;
    log.info(`GET /pursePolicies?query=${JSON.stringify(query)}`);
    return new Promise((resolve, reject) => {
        api.get(url,{ headers },function(data, response) {
            log.info(`GET /pursePolicies?query=${JSON.stringify(query)} Status: ${response.statusCode}`);
            data = getQualifiedPolicies(data);
            return resolve(data);
        })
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
        log.info('PUT: ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode + ' Data: %o', req.body);
    });
}

function patch(req, res) {
    const headers = getHeaders(req);
    api.patch(determineUrl(req) + req.url, { data: req.body, headers }, function(data, response) {
        res.status(response.statusCode).json(data);
        log.info('PATCH: ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode + ' Data: %o', req.body);
    });
}

function del(req, res) {
    const headers = getHeaders(req);
    api.delete(determineUrl(req) + req.url, { data: {}, headers }, function(data, response) {
        var result = data ? data : JSON.parse(true);
        res.status(response.statusCode).json(result);
        log.info('DELETE : ' + decodeURIComponent(req.url) + ' Status: ' + response.statusCode);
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

function getActivityLog(req, res) {
  const { id } = req.params || {};
    let options = {
        idQuery: {
        activityId: [id]
        },
        size: 1,
        index: ACTIVITY_LOG_ES_INDEX
    };
    log.info(`Fetching the elasticsearch logs using options - ${JSON.stringify(options)}`);
    return getLogs(options).then((result) => {
        res.json(result[0] || {});
    });
}

function getTierHistoryLog(req, res) {
    const { id } = req.params || {};
    let options = {
        idQuery: {
            'header.corrId': [id]
        },
        index: TIERHISTORY_LOG_ES_INDEX
    };
    log.info(`Fetching the elasticsearch logs using options - ${JSON.stringify(options)}`);
    return getLogs(options).then((result) => {
        res.json(result || []);
    });
  }

  function getAccrualsLog(req, res) {
    const { id } = req.params || {};
    let options = {
        idQuery: {
          ActivityId: [id]
        },
        index: ACCRUALS_LOG_ES_INDEX
    };
    log.info(`Fetching the elasticsearch logs using options - ${JSON.stringify(options)}`);
    return getLogs(options).then((result) => {
        res.json(result || []);
    })
  }

function getActivityLogByQuery(req, res) {
  const { query } = req.query || {};
  const url = ES_URL + '/' + ACTIVITY_LOG_ES_INDEX + '/_search';
  let data = {};
  try {
    data = JSON.parse(query);
    if (!data.activityId || !data.activityId.length) {
      throw new Error('activity ids not present');
    }
  } catch (error) {
    log.error('Error while parsing data');
    log.error(error);
    res.status(400).json([]);
  }
  let options = {
    idQuery: data,
    size: data.activityId.length,
    index: ACTIVITY_LOG_ES_INDEX
  };
  log.info(`Fetching the elasticsearch logs using options - ${JSON.stringify(options)}`);
  return getLogs(options).then((result) => {
    res.json(result);
  });
}

function getPermissions(options) {
    let headers = getHeaders(options);
    return new Promise((resolve, reject) => {
        let path = '/acl/permissions';
        log.info(`GET ${path}`);
        axios.get(`${API_URL}${path}`, { headers })
            .then(response => {
                log.info(`GET ${path} Status: ${response.status}`);
                return resolve(response.data);
            })
            .catch(err => {
                log.info(`GET ${path} Status: ${getErrorStatus(err)}`);
                return reject(err);
            });
        });
}

function checkPreferences(members, options) {
    let userId = cls.getUserId();
    return new Promise((resolve, reject) => {
        let resultedMembers = [];
        let memberIds = members.map(m => m._id);
        let query = {
            name: 'Discreet Player',
            memberId: {
                $in: memberIds
            }
        };
        let headers = getHeaders(options);
        let path = `/users/${userId}`;
        let url = API_URL + path;
        log.info(`GET ${path}`);
        return axios.get(url, { headers })
        .then(userRes => {
            log.info(`GET ${path} Status: ${userRes.status}`);
            let userLogin = userRes.data && userRes.data.login || '';
            let empNumber = userRes.data && userRes.data.empNumber || userLogin.replace('@directory.local', '');
            let memPrefsPath = `/memberpreferences?query=${JSON.stringify(query)}`;
            log.info(`GET ${memPrefsPath}`);
            axios.get(`${API_URL}${memPrefsPath}`, { headers })
            .then(response => {
                log.info(`GET ${memPrefsPath} Status: ${response.status}`);
                let memberpreferences = response.data;
                for (let member of members) {
                    let preference = memberpreferences.find(p => p.memberId.toString() === member._id.toString());
                    if (preference) {
                        let accessibleUsers = preference.value.split(',').map(v => v.trim());
                        if (!accessibleUsers.includes(empNumber)) {
                            Object.keys(member).forEach(k => {
                                if (!['loyaltyid', '_id'].includes(k)) {
                                    member[k] = '******';
                                }
                            });
                            member.isMasked = true;
                        }
                    }
                    resultedMembers.push(member);
                }
                return resolve(resultedMembers);
            })
        })
        .catch(err => {
            if (options.presentCount < options.retryCount && (err.status === 503 || err.status === 504)) {
                options.presentCount = options.presentCount + 1;
                return checkPreferences(members, options);
            }
            if (err.isAxiosError) {
                log.info(`${err.request.method} ${err.request.path} Status: ${err.response.status}`);
            }
            return reject(err);
        });
    });
}

function applyDiscreetCheck(members, options) {
    members = Array.isArray(members) ? members : [members];
    return new Promise((resolve, reject) => {
        if (config.SPECIAL_FLAGS.indexOf('discreetCheck') === -1) {
            return resolve(members);
        } else {
            return getPermissions(options).then(perms => {
                let hasDiscreetAdminPerm = perms && perms.permissions && perms.permissions.MCP_DiscreetPlayerAdmin &&
                    perms.permissions.MCP_DiscreetPlayerAdmin.read;
                if (hasDiscreetAdminPerm) {
                    return resolve(members);
                }
                options.retryCount = 1;
                options.presentCount = 0;
                return checkPreferences(members, options);
            })
            .then(resolve)
            .catch(reject);
        }
    });
}

function discreetPlayercheck(req, res, next) {
    let memberId = req.body && req.body.memberId;
    return applyDiscreetCheck({_id: memberId}, {headers: req.headers})
        .then(memberArr => {
            if (memberArr.length && memberArr[0].isMasked) {
                return res.json({viewable: false});
            }
            return res.json({viewable: true});
        })
        .catch(err => {
            return next(err);
        });
}

function getRCXProfile(input, headers) {
    const rp = new pm.RCXProfile({});
    let q = input && input.params && input.params.query;
    let query = JSON.parse((q || '{}'));
    if (query.hasOwnProperty('loyaltyId')) {
        input.params.query = JSON.stringify({loyaltyId: query.loyaltyId});
    }
    return rp.getProfile(input).then(data => {
        return applyDiscreetCheck(data, {headers});
    });
}

function getProfile(req, res, next) {
    log.info('Getting profile ' + decodeURIComponent(req.url));
    const Profile = pm[config.CP_APP + 'Profile'];
    if (!Profile) {
        return next(new Error('Invalid profile'));
    }
    const p = new Profile({});
    const headers = getHeaders(req);
    const input = {
        headers,
        params: req.query
    };
    return p.getProfile(input).then((data) => {
        if (config.CP_APP === 'RCX') {
            data = {
              results: data,
              resultCount: data.length,
              rcxCount: data.length
            };
        }
        return data;
    }).then((data) => {
        if (data.hasClientID && data.resultCount === 0 && config.CP_APP !== 'RCX') {
            return getRCXProfile(input, headers).then((results) => ({
                results,
                resultCount: results.length,
                rcxCount: results.length,
                fallback: true
            }));
        }
        return applyDiscreetCheck(data.results, { headers }).then((results) => {
            return { ...data, results };
        });
    }).then((data) => {
        res.status(200).json(data);
    }).catch((e) => {
        if (config.CP_APP !== 'RCX') {
            return getRCXProfile(input, headers)
                .then(data => {
                    let result = {
                        results: data,
                        resultCount: data.length,
                        rcxCount: data.length,
                        fallback: true
                    };
                    res.status(200).json(result);
                }).catch(err => next(err));
        }
        log.error('Error while getting profile %o', e);
        next(e);
    });
}

function getClientProfile(req, res, next) {
    log.info('Getting client profile ' + decodeURIComponent(req.url));
    const Profile = pm[config.CP_APP + 'Profile'];
    if (!Profile) {
        return next(new Error('Invalid profile'));
    }
    const p = new Profile({});
    let trans = null;
    const headers = getHeaders(req);
    const options = {
        headers,
        params: req.query
    };
    if (config.CP_APP === 'RCX') {
        trans = p.getProfile(options);
    } else {
        trans = p.getClientProfile(options).then(d => p.clean(d));
    }
    return trans.then((data) => {
        return applyDiscreetCheck(data, { headers });
    }).then(result => {
        res.status(200).json(result);
    }).catch((e) => next(e));
}

function permissionCheck(req, res, next) {
    const resourceMap = {
        membersegments: 'MCP_Segment'
    }
    const permissionMap = {
        GET: 'read',
        POST: 'create',
        PUT: 'update',
        PATCH: 'update',
        DELETE: 'delete'
    }
    const resource = resourceMap[req.path.split('/')[1]];
    const perm = permissionMap[req.method];
    getPermissions({headers: req.headers}).then(perms => {
        if (perms && perms.permissions && perms.permissions[resource] && perms.permissions[resource][perm]) {
            return next();
        }
        res.status(401).send({message: resource + ': No ' + perm + ' permission'});
    });
}

function getMCPUIConfig(req, res) {
    const headers = getHeaders(req);
    const url = `${API_URL}/mcpuideployedconfigs`;
    
    // First try to get config from API
    axios.get(url, {
        headers,
        params: req.query
    })
    .then(response => {
        const result = response.data;
        
        // Check if we have valid config data from API
        if (Array.isArray(result) && result.length > 0 && result[0] && result[0].deployedConfig && result[0].deployedConfig.config) {
            try {
                // Parse the config to validate it's proper JSON
                const parsedConfig = JSON.parse(result[0].deployedConfig.config);
                
                // Check if the parsed config has any keys
                if (parsedConfig && Object.keys(parsedConfig).length > 0) {
                    return res.json(result);
                }
            } catch (parseError) {
                log.error('Error parsing config from API, falling back to file config');
                log.error(parseError);
                return getConfigFromFile(req, res);
            }
        }
        
        // If we reach here, config from API was invalid or empty
        log.warn('Config not available from API, falling back to file config');
        return getConfigFromFile(req, res);
    })
    .catch(error => {
        log.error('Error fetching UI configs from API, falling back to file config');
        log.error(error);
        return getConfigFromFile(req, res);
    });
}

// Function to safely get a config path
function getConfigPath(org, fileName) {
    try {
        const configPath = `../src/app/shared/services/config/${org}/${fileName || 'config'}.json`;
        require.resolve(configPath);
        return configPath;
    } catch {
        return null;
    }
}

// Function to get config from file as fallback
function getConfigFromFile(req, res) {
    // Get organization and platform from request
    const org = req.query.org;
    const plat = req.query.plat;
    let configPath = null;
    
    // Try to find a valid config path in order of preference
    if (org && plat) {
        configPath = getConfigPath(org, plat);
    }
    
    if (!configPath && org) {
        configPath = getConfigPath(org, 'config');
    }
    
    if (!configPath) {
        configPath = getConfigPath('demo', 'config');
    }
    
    // If we found a valid path, try to load the config
    if (configPath) {
        try {
            const configData = require(configPath);
            log.warn(`Loaded config from ${configPath}`);
            
            // Format response to match API response structure
            return res.json([{
                deployedConfig: {
                    config: JSON.stringify(configData)
                }
            }]);
        } catch (error) {
            log.error(`Error loading config file from ${configPath}:`, error);
        }
    }
    
    // If we reach here, we couldn't load a valid config
    return res.status(500).json({ error: 'Unable to load config' });
}

var router = require('express').Router();

// Routes from both files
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
    .post(saveConnection);

router.route('/templates/import')
    .post(upload);

router.route('/integrations/fileupload')
    .post(upload);

router.route('/activity/:id/log')
    .get(getActivityLog);

router.route('/activity/log')
    .get(getActivityLogByQuery);

router.route('/profile')
    .get(getProfile);

router.route('/clientProfile')
    .get(getClientProfile);

router.route('/tierhistory/:id/log')
    .get(getTierHistoryLog);

router.route('/accruals/:id/log')
    .get(getAccrualsLog);

router.route('/checkdiscreet')
    .post(discreetPlayercheck);

router.route('/getfiles')
    .get(sftpController.getFiles);

router.route('/submitfile')
    .post(sftpController.submitFile);

router.route('/downloadfile/:filename')
    .get(sftpController.downloadFile);

router.route('/membersegments/:id?')
    .post(permissionCheck)
    .delete(permissionCheck);

router.route('/mcpuideployedconfigs')
    .get(getMCPUIConfig);

router.route(/\/(.*?)/)
    .get(get)
    .post(post)
    .put(put)
    .patch(patch)
    .delete(del);

module.exports = router;
