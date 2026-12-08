'use strict';

process.on('uncaughtException', function (err) {
    console.log(err);
});

var express = require('express');
var log = require('log4js').getLogger();
var path = require('path');
var bodyParser = require('body-parser');
var config = require('./config');
const noCache = require('nocache');
var helmet = require('helmet');
var axios = require('axios');
var fs = require('fs');
var EJS = require('ejs');
const cors = require('cors');

// Define the caching options
const options = {
    // maxAge: '8h',
    // setHeaders: (res, path, stat) => {
    //     res.set('Cache-Control', 'public, max-age=28800'); // 30 days in seconds
    // }
};

var app = express();


function getUIVersion() {
    var versionInfo = {};
    var packageJSONContent = fs.readFileSync('package.json');
    var packageJSONObj = JSON.parse(packageJSONContent);
    versionInfo.version = packageJSONObj.version;
    var buildNoJSONContent = fs.readFileSync('buildnumber.json');
    var buildNoJSONObj = JSON.parse(buildNoJSONContent);
    versionInfo.build = buildNoJSONObj.build;
    return versionInfo;
}
app.use(cors());
app.use(helmet());
app.use(noCache());
app.use(helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: ["'self'", 'data:'],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'"]
    }
}));
app.use(bodyParser.json({ limit: 1024 * 1024 * 50 }));
app.use(bodyParser.urlencoded({ limit: 1024 * 1024 * 50, extended: true }));

app.all('/app/status', (req, res) => res.json({ status: 'OK' }));
app.use('/api', require('./controllers/api'));
app.use('/user-login', require('./controllers/login'));
app.use('/admin', require('./controllers/admin'));
app.get('/reset-password', require('./controllers/password'));
app.post('/reset-password', require('./controllers/password'));
app.get('/send-userid', require('./controllers/userid'));
app.post('/send-userid', require('./controllers/userid'));
app.get('/get-flags', (req, res) => res.json(config.UI_FLAGS));

app.get('/int-login', (req, res) => {
    if (config.OKTA_ENABLED) {
        res.redirect(
            `${config.OKTA_AUTH_URL}?response_type=code&repsonse_mode=query&scope=${config.OKTA_AUTH_SCOPE}` +
            `&client_id=${config.OKTA_CLIENT_ID}&redirect_uri=${config.OKTA_REDIRECT_URI}&state=test`
        )
        log.info('OKTA enabled');
    } else {
        log.info('OKTA not enabled');
        res.redirect('/login.html');
    }
})

app.get('/callback', (req, res) => {
    let errorMessage = 'Unknown error';
    if (req.query.error) {
        log.error(`Authorize callback error - ${req.query.error} : ${req.query.error_description}`);
        errorMessage = req.query.error_description || req.query.error;
        return res.redirect(`/stub.html?error=${errorMessage}`);
    }

    let data = `${config.OKTA_CLIENT_ID}:${config.OKTA_CLIENT_SECRET}`;
    let buffer = Buffer.from(data);
    let basicAuth = buffer.toString('base64');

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
        var jwtDecode = require('jwt-decode');
        var API_URL = config.REST_URL + config.VERSION;
        var url = API_URL + `/oidcsync`;
        var jsonToken = jwtDecode(response.data.access_token);
        log.debug('Token from Okta', jsonToken);
        axios({
            method: 'post',
            url,
            headers: {
                'accept': 'application/json',
                'Content-Type': 'application/json'
            },
            data: {
                access_token: response.data.access_token,
                id_token: response.data.id_token,
                secret: config.OKTA_API_UI_KEY
            }
        }).then((result) => {
            var data = result.data;
            var uiVersion = getUIVersion();
            res.redirect(`/stub.html?token=${response.data.access_token}&idtoken=${response.data.id_token}&username=${data.login}` +
                `&version=${data.version}&build=${data.build}&uiVersion=${uiVersion.version}&uiBuild=${uiVersion.build}`);
        }).catch((err) => {
            if (err && err.response && err.response.data) {
                errorMessage = err.response.data.message;
            } else {
                log.error('Unknown error while calling oidcsync');
            }
            log.error(err);
            res.redirect(`/stub.html?error=${errorMessage}`);
        });

    }).catch(e => {
        if (e && e.response && e.response.data) {
            errorMessage = e.response.data.error_description || e.response.data.error;
        } else {
            log.error('Unknown error while calling okta token');
        }
        log.error(e);
        return res.redirect(`/stub.html?error=${errorMessage}`);
    });

})

app.engine('html', EJS.renderFile);
app.set('view engine', 'html');
app.set('views', __dirname);

app.use(express.static(path.join(__dirname, "..", 'build'), options));

app.get('/*', function (req, res) {
    res.sendFile(path.join(__dirname, "..", 'build', "index.html"));
});

try {
    if (!module.parent) {
        app.listen(config.PORT, function () {
            console.log(`Server is listening on port ${config.PORT}`);
        }).on('error', (err) => {
            console.error('Error starting the server: ', err);
        }).keepAliveTimeout = 0;
    } else {
        module.exports = app;
    }
} catch (err) {
    console.error("Error in starting the server:", err);
}
