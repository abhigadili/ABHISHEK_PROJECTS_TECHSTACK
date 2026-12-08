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
const { getHeaders } = require('./utils');
var app = express();

app.use(require('cors')());
const cors = require('cors');
app.use(cors());
app.use(compression());
app.use(helmet({
        contentSecurityPolicy: false,
        cacheControl: {
            noStore: true,
        },
    })
);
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

app.all('/app/status', (req, res) => res.json({ status: 'OK' }));
app.get('/init', (req, res) => res.json({
    config: {
      REST_URL: config.REST_API_URL,
      RC_REST_URL: config.RC_REST_URL
    }
  }))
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
        res.redirect(
            `${config.OKTA_AUTH_URL}?response_type=code&repsonse_mode=query&scope=${config.OKTA_AUTH_SCOPE}` +
            `&client_id=${config.OKTA_CLIENT_ID}&redirect_uri=${config.OKTA_REDIRECT_URI}&state=test`
        );
        log.info('OKTA enabled');
    } else {
        log.info('OKTA not enabled');
        res.redirect('/#/login?okta=false');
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
        return res.redirect(`/stub.html?error=${errorMessage}`);
    }
    log.info(`Posting: ${config.OKTA_TOKEN_URL}`);
    axios({
        method: 'post',
        url: `${config.OKTA_TOKEN_URL}`,
        headers: {
            'accept': 'application/json',
            'authorization':  `Basic ${basicAuth}`,
            'content-type': 'application/x-www-form-urlencoded'
        },
        data: `grant_type=authorization_code&redirect_uri=${config.OKTA_REDIRECT_URI}&code=${req.query.code}`
    }).then(response => {
        var API_URL = config.REST_URL + config.VERSION;
        var url = API_URL + `/oidcsync`
        const headers = getHeaders(req);
        axios({
            method: 'post',
            url,
            headers,
            data: {
                access_token: response.data.access_token,
                id_token: response.data.id_token,
                secret: config.OKTA_API_UI_KEY
            }
        }).then(function(result) {
            var data = result.data;
            res.redirect(`/stub.html?token=${response.data.access_token}&idtoken=${response.data.id_token}&username=${data.login}` +
            `&version=${data.version}&build=${data.build}&orgName=${data.orgName}`);
        }).catch(function(err) {
            if (err && err.response && err.response.data) {
                errorMessage = err.response.data.message;
            } else {
                log.error('Unknown error while calling oidcsync');
            }
            log.error(err.message);
            res.redirect(`/stub.html?error=${errorMessage}`);
        });

    }).catch((err) => {
        if (err && err.response && err.response.data) {
            errorMessage = err.response.data.error_description || err.response.data.error;
        } else {
            log.error('Unknown error while calling okta token');
        }
        log.error(err);
        return res.redirect(`/stub.html?error=${errorMessage}`);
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
