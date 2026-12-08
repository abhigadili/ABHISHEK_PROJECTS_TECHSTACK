'use strict';

var cfg = require('../config');
var secrets = {JWT_SECRET: cfg.JWT_SECRET, JWT_PL_SECRET: cfg.JWT_PL_SECRET, JWT_SALT: cfg.JWT_SALT};
var auth = require('@lm-org/auth');
const log = require('../custom-logger')('AUTH-MW');
const jwtDecode = require('jwt-decode');
const cacheUtils = require('./cache-utils');
const cls = require('@lm-org/cls');
const axios = require('axios');
const { getHeaders, getErrorStatus } = require('../utils');
var AuthManager = auth.AuthManager;

let authManager = new AuthManager(secrets);
var API_URL = cfg.REST_URL + cfg.VERSION;

function fetchUser(user, req, cb) {
    let query = JSON.stringify({
        login: user
    });
    let path = `/users?query=${query}`;
    let url = API_URL + path;
    log.info(`GET ${path}`);
    let headers = getHeaders(req);
    log.debug(`Request headers:`, JSON.stringify(headers, null, 2));
    return axios.get(url, {headers})
        .then(result => {
            log.info(`GET ${path} Status: ${result.status}`);
            if (!result || !result.data || !result.data.length) {
                return cb(new Error('User not Found'));
            }
            let user = result.data[0];
            cacheUtils.setUser(user.login, user._id);
            cls.setUserId(user._id);
            return cb();
        })
        .catch(err => {
            log.info(`GET ${path} Status: ${getErrorStatus(err)}`);
            log.error(err);
            return cb(err)
        });
}

module.exports = (req, res, next) => {
    let bearerToken = req.headers && (req.headers.authorization || req.headers.Authorization);
    let authToken;
    let username;
    if (bearerToken && bearerToken !== 'Bearer null') {
        authToken = bearerToken.split(' ').pop();
        if (cfg.OKTA_ENABLED) {
            try {
                let userNameSource = cfg.OKTA_USER_NAME.split(':');
                let jsontoken = jwtDecode(authToken);
                username = jsontoken && jsontoken[userNameSource[1]];
                if (!username) {
                    // Invalid token or missing username
                    cls.setUserId(null);
                    cls.set('user', null);
                    return next();
                }
                cls.set('user',{login: username});
                if (cacheUtils.getUser(username)) {
                    cls.setUserId(cacheUtils.getUser(username));
                    return next();
                } else {
                    return fetchUser(username, req, next);
                }
            } catch (error) {
                 // Token decode error - likely invalid token after logout
                log.error(error);
                cls.setUserId(null);
                cls.set('user', null);
                return next();
            }
        } else {
            return authManager.getUserFromToken(authToken, (err, user) => {
                if (err || !user) {
                    // Token invalid/expired or no user - set to null and let request pass through
                    // The main API server will handle proper validation and return appropriate error codes
                    cls.setUserId(null);
                    cls.set('user', null);
                    return next();
                }
                username = user.login;
                cls.set('user',user);
                if (cacheUtils.getUser(username)) {
                    cls.setUserId(cacheUtils.getUser(username));
                    return next();
                } else {
                    return fetchUser(username, req, next);
                }
            })
        }
    } else {
        cls.setUserId(null);
        cls.set('user', null);
        return next();
    }
};
