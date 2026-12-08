// 'use strict';

process.on('uncaughtException', function(err) {
    console.log(err);
});

var express = require('express');
const log = require('./custom-logger')('APP');
var path = require('path');
var bodyParser = require('body-parser');
var config = require('./config');
var helmet = require('helmet');
var compression = require('compression');
var EJS  = require('ejs');
var axios = require('axios');
var cls = require('@lm-org/cls');
const { getHeaders, getErrorStatus } = require('./utils');
var app = express();

app.use(require('cors')());
app.use(compression());
const oktaContentSp = config.OKTA_CONTENT_SP;
const frameAncestors = oktaContentSp ? oktaContentSp.split(',') : [];
frameAncestors.unshift("'self'");
app.use(helmet.contentSecurityPolicy({
    'directives': {
      scriptSrcAttr: ["'unsafe-inline'"],
      frameAncestors: frameAncestors,
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"]
    }
}));
app.use(bodyParser.json({limit: 1024 * 1024 * 50}));
app.use(bodyParser.urlencoded({limit: 1024 * 1024 * 50, extended: true}));

app.use((req, res, next) => {
    cls.ns.bindEmitter(req);
    cls.ns.bindEmitter(res);
    cls.ns.run(_ => { // jshint ignore:line
        cls.setRequestId(req.get('X-Request-ID') || req.get('x-request-id'));
        cls.set('user-token', req.headers.authorization || req.headers.Authorization);
        return next();
    });
});

// Token refresh endpoint - only available when OKTA is enabled
app.post('/refresh-token', (req, res) => {
    // Check if OKTA is enabled
    if (!config.OKTA_ENABLED) {
        return res.status(400).json({ error: 'Token refresh is only available when OKTA is enabled' });
    }
    
    const refreshToken = req.body.refreshToken;
    
    if (!refreshToken) {
        return res.status(400).json({ error: 'No refresh token provided' });
    }

    log.info(`[REFRESH-TOKEN] Starting refresh for token: ${refreshToken.substring(0, 20)}...`);
        
    log.info(`POST ${config.OKTA_TOKEN_URL} - Refreshing token`);

    const formData = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: config.OKTA_CLIENT_ID,
        client_secret: config.OKTA_CLIENT_SECRET,
        refresh_token: refreshToken
      });

      log.debug('[REFRESH-TOKEN] FormData to send: ', formData.toString());
    
      axios({
        method: 'post',
        url: config.OKTA_TOKEN_URL,
        headers: {
          'accept': 'application/json',
          'content-type': 'application/x-www-form-urlencoded'
        },
        data: formData.toString()
      }).then(response => {
        log.info(`POST ${config.OKTA_TOKEN_URL} Status: ${response.status} - Token refreshed successfully`);
        log.debug(`Full response data:`, JSON.stringify(response.data, null, 2));
        res.json(response.data);
      }).catch(err => {
        log.error(`POST ${config.OKTA_TOKEN_URL} Status: ${getErrorStatus(err)} - Token refresh failed`);
        log.error(`Error details:`, err.response?.data || err.message);
        res.status(401).json({ error: 'Failed to refresh token' });
      });
});

app.all('/app/status', (req, res) => res.json({ status: 'OK' }));
app.use(require('./controllers/auth-mw'));
app.use('/api', require('./controllers/api'));
app.use('/login', require('./controllers/login'));
app.post('/reset-password*', require('./controllers/password'));
app.post('/send-userid', require('./controllers/userid'));
app.use('/serverinfo', require('./controllers/serverinfo'));

app.use(function(err, req, res, next) {
    if (!err) {
        return next();
    }
    log.error(err.stack || err);
    if (err.isAxiosError) {
        return res.status((err.response.status || 500)).json(err.response.data);
    }
    return res.status(500).json({message: err.message});
});

app.engine('html', EJS.renderFile);

app.set('view engine', 'ejs');

app.get('/int-login', (req, res) => {
    if (config.OKTA_ENABLED) {
        let queryString = req.query && JSON.stringify(req.query) || 'test';
        queryString = encodeURIComponent(queryString);
        const url = `${config.OKTA_AUTH_URL}?response_type=code&repsonse_mode=query&scope=${config.OKTA_AUTH_SCOPE}` +
            `&client_id=${config.OKTA_CLIENT_ID}&redirect_uri=${config.OKTA_REDIRECT_URI}&state=${queryString}`;
        log.debug(`Auth call to OIDC: ${url}`);
        res.redirect(url);
        log.info('OKTA enabled');
    } else {
        log.info('OKTA not enabled');
        const loginUrl = '/#/login?okta=false';
        log.debug(`redirecting to ${loginUrl}`);
        res.redirect(loginUrl);
    }
});

app.get('/callback', (req, res) => {
    let data = `${config.OKTA_CLIENT_ID}:${config.OKTA_CLIENT_SECRET}`;
    let buffer = Buffer.from(data);
    let basicAuth = buffer.toString('base64');
    let errorMessage = 'Unknown error';
    if (req.query.error) {
        log.error(`Authorize callback error - ${req.query.error} : ${req.query.error_description}`);
        errorMessage = req.query.error_description || req.query.error;
        const redirectUrl = `/stub.html?error=${errorMessage}`;
        log.info(`Calling stub url::${redirectUrl}`);
        return res.redirect(redirectUrl);
    }
    const authData = `grant_type=authorization_code&redirect_uri=${config.OKTA_REDIRECT_URI}&code=${req.query.code}`;
    log.info(`Calling token url::${config.OKTA_TOKEN_URL} with data::${authData}`);
    axios({
        method: 'post',
        url: `${config.OKTA_TOKEN_URL}`,
        headers: {
            'accept': 'application/json',
            'authorization':  `Basic ${basicAuth}`,
            'content-type': 'application/x-www-form-urlencoded'
        },
        data: authData
    }).then(response => {
        var API_URL = config.REST_URL + config.VERSION;
        var url = API_URL + `/oidcsync`
        const headers = getHeaders(req);
        const data = {
            access_token: response.data.access_token,
            id_token: response.data.id_token,
            secret: config.OKTA_API_UI_KEY
        };
        log.debug(`Calling OIDC sync url::${url} with data::${JSON.stringify(data)}`);
        axios({
            method: 'post',
            url,
            headers,
            data
        }).then(function(result) {
            log.info(`POST /oidcsync Status: ${result.status}`);
            var data = result.data;
            log.info(`Login successful for Okta user: ${data.login}`);
            var queryParams = {
                token: response.data[config.OKTA_TOKEN_FOR_CRUD],
                idtoken: response.data.id_token,
                accessToken: response.data.access_token,
                refreshToken: response.data.refresh_token,
                username: data.login,
                version: data.version,
                build: data.build,
                orgName: data.orgName,
                state: req.query.state,
                tokenTypeForCrud: config.OKTA_TOKEN_FOR_CRUD,
                tokenExpirationBuffer: config.OKTA_TOKEN_EXPIRATION_BUFFER
            };
            var redirectURL = `/stub.html?${new URLSearchParams(queryParams).toString()}`;
            log.info(`Opening FXUI on successful authentication`);
            log.debug(`Opening FXUI on successful authentication :: ${redirectURL}`);
            res.redirect(redirectURL);
        }).catch(function(err) {
            if (err.isAxiosError) {
                log.info(`POST /oidcsync Status: ${getErrorStatus(err)}`);
            }
            if (err && err.response && err.response.data) {
                errorMessage = err.response.data.message;
            } else {
                log.error('Unknown error while calling oidcsync');
            }
            log.error(err && err.stack || err);
            const errorUrl = `/stub.html?error=${errorMessage}`;
            log.debug(`Calling stub url::${errorUrl}`);
            res.redirect(errorUrl);
        });

    }).catch((err) => {
        log.error(err && err.stack || err);
        const errorUrl = `/stub.html?error=${errorMessage}`;
        log.info(`Calling stub url::${errorUrl}`);
        return res.redirect(errorUrl);
    });

});

app.get('/ja', function(req, res) {
    app.set('views', path.join(__dirname, 'dist/ja'));
    res.render('index.html');
});

app.get('/', function(req, res) {
    app.set('views', path.join(__dirname, 'dist/en'));
    res.render('index.html');
});

app.get('/stub*', function(req, res) {
    app.set('views', path.join(__dirname, 'src'));
    res.render('stub.html');
});

app.get('/error*', function(req, res) {
    app.set('views', path.join(__dirname, 'src'));
    res.render('error.html');
});

app.use(express.static(path.join(__dirname, 'dist/en')));
app.use('/ja/', express.static(path.join(__dirname, 'dist/ja')));
if (!module.parent) {
        app.listen(config.PORT, function() {
        log.info('Server is listening on port ' + config.PORT);
    }).keepAliveTimeout = 0;
} else {
    module.exports = app;
}
