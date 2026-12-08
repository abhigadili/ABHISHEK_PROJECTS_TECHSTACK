// 'use strict';

process.on('uncaughtException', function (err) {
    console.log(err);
});

var express = require('express');
const log = require('./custom-logger')('APP');
var path = require('path');
var bodyParser = require('body-parser');
var config = require('./config');
var helmet = require('helmet');
var compression = require('compression');
var EJS = require('ejs');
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
      'frameAncestors': frameAncestors
    }
}));
app.use(bodyParser.json({ limit: 1024 * 1024 * 50 }));
app.use(bodyParser.urlencoded({ limit: 1024 * 1024 * 50, extended: true }));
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
    
    let data = `${config.OKTA_CLIENT_ID}:${config.OKTA_CLIENT_SECRET}`;
    let buffer = Buffer.from(data);
    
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
app.use('/power-bi', require('./controllers/powerbi'));
app.use('/api', require('./api-mw'), require('./controllers/api'));
app.use('/login', require('./controllers/login'));
app.post('/reset-password*', require('./controllers/password'));
app.post('/send-userid', require('./controllers/userid'));
app.post('/member-merge', require('./controllers/member-merge'));
app.get('/streaks-api', (req, res) => res.json({ api: config.STREAKS_GRAPH_API }));
app.get('/get-mode', (req, res) => res.json({ mode: config.ACTIVITY_HISTORY_MODE }));
app.get('/get-member-alert', (req, res) => { res.json({ memberAlert: config.MEMBER_ALERT })});
app.use('/serverinfo', require('./controllers/serverinfo'));

app.use(function (err, req, res, next) {
    if (!err) {
        return next();
    }
    log.error(err.stack || err);
    if (err.isAxiosError) {
        return res.status((err.response.status || 500)).json(err.response.data);
    }
    return res.status(500).json({ message: err.message });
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
        return res.status(400).json({ error: errorMessage });
    }
    log.info(`Posting: ${config.OKTA_TOKEN_URL}`);
    axios({
        method: 'post',
        url: `${config.OKTA_TOKEN_URL}`,
        headers: {
            'accept': 'application/json',
            'authorization': `Basic ${basicAuth}`,
            'content-type': 'application/x-www-form-urlencoded'
        },
        data: `grant_type=authorization_code&redirect_uri=${config.OKTA_REDIRECT_URI}&code=${req.query.code}`
    }).then(response => {
        var API_URL = config.REST_URL + config.VERSION;
        var url = API_URL + `/oidcsync`
        const headers = {
            'accept': 'application/json',
            'Authorization': `Bearer ${response.data.access_token}`,
            'content-type': 'application/json',
            ...getHeaders(req)
        }


        axios({
            method: 'post',
            url,
            headers,
            data: {
                access_token: response.data.access_token,
                id_token: response.data.id_token,
                secret: config.OKTA_API_UI_KEY
            }
        }).then(function (result) {
            var data = result.data;
            try {
                // Use a configured frontend URL or default to localhost:4200
                const frontendUrl = config.OKTA_POST_LOGOUT_REDIRECT_URI || 'http://localhost:4200';
                

                // Make sure we're not redirecting to our own callback endpoint
                if (frontendUrl.includes('/callback')) {
                    log.error('Potential redirect loop detected. Check OKTA_POST_LOGOUT_REDIRECT_URI configuration.');
                    return res.status(500).json({ error: 'Invalid redirect configuration' });
                }

                // Ensure we have the tokens from the result data
                const token = response.data.access_token;
                const idToken = response.data.id_token;
                const username = data.login || '';
                const orgName = data.orgName || '';

                // Ensure we're redirecting directly to stub.html, not through /login
                const stubUrl = `${frontendUrl}/stub.html`;

                // Don't set too many parameters - keep it simple
                const params = new URLSearchParams();
                params.set('token', token);
                params.set('idtoken', idToken);
                params.set('username', username);
                if (orgName) params.set('orgName', orgName);

                // Create the final redirect URL
                const redirectUrl = `${stubUrl}?${params.toString()}`;

                // log.info(`Redirecting directly to: ${redirectUrl}`);

                // Use 302 redirect to ensure browser follows directly
                return res.status(302).location(redirectUrl).send();
                // Alternative: return res.redirect(302, redirectUrl);
            } catch (redirectError) {
                log.error('Error during redirect preparation:', redirectError);
                return res.status(500).json({ error: 'Failed to process authentication response' });
            }
        }).catch(function (err) {
            if (err && err.response && err.response.data) {
                errorMessage = err.response.data.message || err.response.data.error;
                log.error(`oidcsync error response: ${JSON.stringify(err.response.data)}`);
                log.error(`oidcsync error status: ${err.response.status}`);
            } else {
                log.error('Unknown error while calling oidcsync');
            }
            log.error(err.message);
            res.status(500).json({ error: errorMessage });
        });

    }).catch((err) => {
        if (err && err.response && err.response.data) {
            errorMessage = err.response.data.error_description || err.response.data.error;
        } else {
            log.error('Unknown error while calling okta token');
        }
        log.error(err);
        return res.status(500).json({ error: errorMessage });
    });

});

app.get('/ja', function (req, res) {
    app.set('views', path.join(__dirname, 'dist/ja'));
    res.render('index.html');
});

app.get('/', function (req, res) {
    app.set('views', path.join(__dirname, 'dist/en'));
    res.render('index.html');
});

app.get('/config', (req, res) => {  
  res.json({
    REST_URL: config.REST_URL,
    OKTA_POST_LOGOUT_REDIRECT_URI: config.OKTA_POST_LOGOUT_REDIRECT_URI,
    VERSION: config.VERSION,
    SPECIAL_FLAGS: config.SPECIAL_FLAGS,
    FX_METADATA_URL: config.FX_METADATA_URL,
    OKTA_ENABLED: config.OKTA_ENABLED,
    OKTA_LOGIN_URL: config.OKTA_LOGIN_URL,
    OKTA_LOGOUT_URL: config.OKTA_LOGOUT_URL,
    FX_ROLE_PATTERN: config.FX_ROLE_PATTERN,
    MAX_CONTROL_RATE: config.MAX_CONTROL_RATE,
    TEMPLATE_TEST_FILE_SIZE: config.TEMPLATE_TEST_FILE_SIZE,
    INTEGRARTION_FILE_SIZE: config.INTEGRARTION_FILE_SIZE,
  });
});


app.get('/stub*', function (req, res) {
    app.set('views', path.join(__dirname, 'src'));
    res.render('stub.html');
});

app.get('/error*', function (req, res) {
    app.set('views', path.join(__dirname, 'src'));
    res.render('error.html');
});

app.use(express.static(path.join(__dirname, 'dist/en')));
app.use('/ja/', express.static(path.join(__dirname, 'dist/ja')));
if (!module.parent) {
    app.listen(config.PORT, function () {
        log.info('Server is listening on port ' + config.PORT);
    }).keepAliveTimeout = 0;
} else {
    module.exports = app;
}