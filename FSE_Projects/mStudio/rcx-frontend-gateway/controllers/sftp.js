let Client = require('ssh2-sftp-client');
const sftp = new Client();
const fs = require('fs');
const config = require('../config');
const log = require('../custom-logger')('SFTP');
const multiparty = require('multiparty');
const moment = require('moment');
const axios = require('axios');
const cls = require('@lm-org/cls');
const { getHeaders, getErrorStatus } = require('../utils');
const _ = require('lodash');

var API_URL = config.REST_URL + config.VERSION;

const permsMap = {
    'Group Tier Force': 'MCP_GroupForceTier',
    'Group Rewards Points': 'MCP_GroupRP',
    'Group Tier Credits': 'MCP_GroupTC'
};

function connectToSftp() {
    log.info('Connecting to sftp ' + config.SFTP_URL);
    return sftp.connect({
        host: config.SFTP_URL,
        username: config.SFTP_USERNAME,
        privateKey: config.SFTP_KEY
    });
}

(() => {
    if (config.SFTP_URL) {
        connectToSftp()
        .then(() => {
            log.info('Connected to sftp ' + config.SFTP_URL);
        })
        .catch(err => {
            log.error('Failed to connect to SFTP');
        });
    }
})();

function resolveFolder(type) {
    folder = '';
    if (type === 'Group Tier Force') {
        folder = config.SFTP_GFT_DIR;
    } else if (type === 'Group Rewards Points') {
        folder = config.SFTP_GRP_DIR;
    } else if (type === 'Group Tier Credits') {
        folder = config.SFTP_GTC_DIR;
    }
    return folder;
}

function resolvePrefix(type) {
    let prefix = '';
    switch(type) {
        case 'Group Tier Force': 
            prefix = 'RCX_GroupForceTier';
            break;
        case 'Group Rewards Points':
            prefix = 'RCX_GroupRP';
            break;
        case 'Group Tier Credits':
            prefix = 'RCX_GroupTC';
            break;
    }
    return prefix;
}

function resolveFolderUsingPrefix(fileName) {
    if (fileName.indexOf('RCX_GroupForceTier') > -1) {
        return config.SFTP_GFT_DIR;
    } else if (fileName.indexOf('RCX_GroupRP') > -1) {
        return config.SFTP_GRP_DIR;
    } else if (fileName.indexOf('RCX_GroupTC') > -1) {
        return config.SFTP_GTC_DIR;
    }
    return null;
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

function checkPermission(req, requiredPerms) {
    let permkeys = Object.keys(requiredPerms);
    return new Promise((resolve, reject) => {
        return getPermissions(req)
            .then(perms => {
                if (perms && perms.permissions) {
                    for (let perm of permkeys) {
                        if (!perms.permissions[perm] || !perms.permissions[perm][requiredPerms[perm]]) {
                            return reject(new Error(`${perm} - No ${_.capitalize(requiredPerms[perm])} Permission`));
                        }
                    }
                    return resolve();
                }
                return reject(new Error(`${permkeys[0]} - No ${_.capitalize(requiredPerms[permkeys[0]])} Permission`));
            })
            .catch(reject);
    });
}

function getFiles(req, res, next) {
    let userId = cls.getUserId();
    if (!userId) {
        let errorMsg = 'ERROR: UNAUTHORIZED';
        return next(new Error(errorMsg));
    }
    let type = req.query && req.query.type;
    let source = req.query && req.query.source;
    let folder = resolveFolder(type);
    let result, userEmpNumber;
    let headers = getHeaders(req);
    let userPath = `/users/${userId}?select=login`;
    let userUrl = API_URL + userPath;
    let requiredPerms = {
        'MCP_FileUploads': 'read',
        [permsMap[type]]: 'read'
    };
    return checkPermission(req, requiredPerms)
    .then(() => {
            log.info('GET ' + userPath);
            return axios.get(userUrl, { headers })
        })
        .then(result => {
            log.info(`GET ${userPath} Status: ${result.status}`);
            let user = result.data;
            if (!user) {
                let errorMsg = 'User not found';
                throw new Error(errorMsg);
            }
            userEmpNumber = user.login.replace('@directory.local', '');
            if (!sftp.sftp) {
                sftp.endCalled = true;
                return connectToSftp();
            } else {
                return Promise.resolve();
            }
        })
        .then(() => {
            let prefix = resolvePrefix(type);
            let regex = '^' + prefix + '_' + userEmpNumber + '_';
            log.info(`Fetching File of ${type} type from ${source} folder`);
            return sftp.list(`${folder}/${source}`, regex);
        })
        .then(data => {
            result = data;
            return res.send(result.map(file => file.name));
        })
        .catch((err) => {
            log.error(err.stack ? err.stack : err);
            return next(err);
        });
        
}

function submitFile(req, res, next) {
    let userId = cls.getUserId();
    if (!userId) {
        let errorMsg = 'ERROR: UNAUTHORIZED';
        return next(new Error(errorMsg));
    }
    var formRequestReader = new multiparty.Form();
    formRequestReader.parse(req, function(err, fields, files) {
        if (err) {
            return next(err);
        }
        let userEmpNumber;
        let type = fields.fields && fields.fields[0];
        let siteId = fields.fields && fields.fields[1];
        let file = files.file && files.file[0];
        let folder = resolveFolder(type);
        let currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
        let prefix = resolvePrefix(type);
        let toPutSite = type !== 'Group Tier Force';
        if (file.originalFilename.split('.').pop() !== 'csv') {
            let errorMsg = 'File should be in csv format only';
            return next(new Error(errorMsg));
        }
        let data = fs.createReadStream(file.path);
        let headers = getHeaders(req);
        let userPath = `/users/${userId}?select=login`;
        let userUrl = API_URL + userPath;
        let requiredPerms = {
            'MCP_FileUploads': 'create',
            [permsMap[type]]: 'create'
        };
        let newFileName;
        return checkPermission(req, requiredPerms)
        .then(() => {
                log.info('GET ' + userPath);
                return axios.get(userUrl, { headers: {...headers, ...file.headers} })
            })
            .then(result => {
                log.info(`GET ${userPath} Status: ${result.status}`);
                let user = result.data;
                if (!user) {
                    let errorMsg = 'User not found';
                    throw new Error(errorMsg);
                }
                userEmpNumber = user.login.replace('@directory.local', '');
                if (!sftp.sftp) {
                    sftp.endCalled = true;
                    return connectToSftp();
                } else {
                    return Promise.resolve();
                }
            })
            .then(() => {
                log.info(`Posting ${type} file to SFTP`);
                newFileName = `${prefix}_${userEmpNumber}_${toPutSite ? siteId + '_' : ''}${currentDate}.csv`;
                return sftp.put(data, `${folder}/incoming/${newFileName}`);
            })
            .then(() => {
                log.info('File Submitted Successfully with name ' + newFileName);
                return res.send({status: 'success'});
            })
            .catch((err) => {
                log.error(err.stack ? err.stack : err);
                return next(err);
            });
    });
}

function downloadFile(req, res, next) {
    let userId = cls.getUserId();
    if (!userId) {
        let errorMsg = 'ERROR: UNAUTHORIZED';
        return next(new Error(errorMsg));
    }
    let headers = getHeaders(req);
    let fileName = req.params && req.params.filename;
    let fileNameArr = fileName.split('_');
    let userPath = `/users/${userId}?select=login`;
    let userUrl = `${API_URL}${userPath}`;
    let typePerm = 'MCP_' + fileNameArr[1];
    let requiredPerms = {
        'MCP_FileUploads': 'read',
        [typePerm]: 'read'
    };
    return checkPermission(req, requiredPerms)
        .then(() => {
            log.info(`GET ${userPath}`);
            return axios.get(userUrl, { headers })
        })
        .then(result => {
            log.info(`GET ${userPath} Status: ${result.status}`);
            let user = result.data;
            if (!user) {
                let errorMsg = 'User not found';
                throw new Error(errorMsg);
            }
            userEmpNumber = user.login.replace('@directory.local', '');
            if (userEmpNumber !== fileNameArr[2]) {
                throw new Error('You cannot download the file ' + fileName);
            }
            if (!sftp.sftp) {
                sftp.endCalled = true;
                return connectToSftp();
            } else {
                return Promise.resolve();
            }
        })
        .then(() => {
            let folder = resolveFolderUsingPrefix(fileName);
            if (!folder) {
                throw new Error('Invalid File Name ' + fileName);
            }
            log.info(`Getting the file ${fileName} from ${folder} outgoing folder`);
            return sftp.get(`${folder}/outgoing/${fileName}`, res);
        })
        .catch(err => {
            log.error(err.stack ? err.stack : err);
            return next(err);
        });
}

module.exports = {
    getFiles,
    submitFile,
    downloadFile
}