/*jshint latedef:nofunc*/
/*jshint loopfunc:true*/
var Client = require('node-rest-client').Client;
var config = require('../config');
var Captchapng = require('captchapng');
var ses = {};
var fs = require('fs');

var options = {
    mimetypes: {
        json: ["application/json", "application/json; charset=UTF-8", "application/json;charset=utf-8"]
    }
};

var api = new Client(options);

var getCaptcha = function (req, res) {
    var thisIP = getClientIp(req);

    if (!ses[thisIP]) {
        ses[thisIP] = {
            invalidLogIns: 0
        };
    }

    var dat = {
        captcha: ses[thisIP].image
    };

    return res.status(200).json(dat);
};

var get = function (req, res) {
    var thisIP = getClientIp(req);
    if (ses && ses[thisIP] && ses[thisIP].captchaText) {
        return newCaptcha(function (text, fileData) {
            ses[thisIP].captchaText = text;
            var locals = { data: { captcha: fileData } };
            return res.render('login', { locals: locals });
        });
    }
    res.render('login', { title: "RCX" });
};

var API_URL = config.REST_URL + config.VERSION;

var put = function (req, res) {
    var thisIP = getClientIp(req);

    return newCaptcha(function (text, fileData) {
        ses[thisIP].captchaText = text;
        ses[thisIP].image = fileData;
        var dat = {
            captcha: fileData
        };

        return res.status(200).json(dat);
    });
};

function getClientIp(req) {
    // source: https://github.com/pbojinov/request-ip/blob/master/index.js

    // the ipAddress we return
    var ipAddress = '';

    // workaround to get real client IP
    // most likely because our app will be behind a [reverse] proxy or load balancer
    var clientIp = req.headers['x-client-ip'];
    var forwardedForAlt = req.headers['x-forwarded-for'];
    var realIp = req.headers['x-real-ip'];

    // more obsure ones below
    var clusterClientIp = req.headers['x-cluster-client-ip'];
    var forwardedAlt = req.headers['x-forwarded'];
    var forwardedFor = req.headers['forwarded-for'];
    var forwarded = req.headers['forwarded'];//jshint ignore: line

    // remote address check
    var reqConnectionRemoteAddress = req.connection ? req.connection.remoteAddress : null;
    var reqSocketRemoteAddress = req.socket ? req.socket.remoteAddress : null;
    var reqConnectionSocketRemoteAddress = (req.connection && req.connection.socket) ? req.connection.socket.remoteAddress : null;
    var reqInfoRemoteAddress = req.info ? req.info.remoteAddress : null;

    if (clientIp) {
        // x-client-ip
        ipAddress = clientIp;
    } else if (forwardedForAlt) {
        // x-forwarded-for
        // x-forwarded-for header is more common
        // it may return multiple IP addresses in the format: 
        // "client IP, proxy 1 IP, proxy 2 IP" 
        // we pick the first one
        var forwardedIps = forwardedForAlt.split(',');
        ipAddress = forwardedIps[0];
    } else if (realIp) {
        // x-real-ip 
        // (default nginx proxy/fcgi)
        // alternative to x-forwarded-for
        // used by some proxies
        ipAddress = realIp;
    } else if (clusterClientIp) {
        // x-cluster-client-ip 
        // (Rackspace LB and Riverbed's Stingray)
        // http://www.rackspace.com/knowledge_center/article/controlling-access-to-linux-cloud-sites-based-on-the-client-ip-address
        // https://splash.riverbed.com/docs/DOC-1926
        ipAddress = clusterClientIp;
    } else if (forwardedAlt) {
        // x-forwarded
        ipAddress = forwardedAlt;
    } else if (forwardedFor) {
        // forwarded-for
        ipAddress = forwardedFor;
    } else if (forwarded) {
        // forwarded
        ipAddress = forwarded;
    } else if (reqConnectionRemoteAddress) {
        // remote address checks
        ipAddress = reqConnectionRemoteAddress;
    } else if (reqSocketRemoteAddress) {
        ipAddress = reqSocketRemoteAddress;
    } else if (reqConnectionSocketRemoteAddress) {
        ipAddress = reqConnectionSocketRemoteAddress;
    } else if (reqInfoRemoteAddress) {
        ipAddress = reqInfoRemoteAddress;
    } else {
        // return null if we cannot find an address
        ipAddress = null;
    }

    return ipAddress;
}

function newCaptcha(cb) {
    var randNum = parseInt(Math.random() * 9000 + 1000, 10);
    var captcha = new Captchapng(80, 30, randNum);// width,height,numeric captcha
    captcha.color(0, 0, 0, 0);// First color: background (red, green, blue, alpha)
    captcha.color(80, 80, 80, 255);// Second color: paint (red, green, blue, alpha)

    var img = captcha.getBase64();

    return cb(randNum.toString(10), 'data:image/png;base64,' + img);
}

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

var post = function (req, res) {
    var thisIP = getClientIp(req);

    if (!ses[thisIP]) {
        ses[thisIP] = {
            invalidLogIns: 0
        };
    }

    // check for wrong captcha string
    if (ses[thisIP].captchaText && ses[thisIP].captchaText !== req.body.captcha) {

        return newCaptcha(function (text, fileData) {
            ses[thisIP].captchaText = text;

            var err = {
                code: 1110,
                message: "Invalid code entered.",
                status: 401,
                captcha: fileData
            };

            return res.status(401).json(err);
        });
    }

    var locale = req.body.locale;

    api.post(API_URL + '/login?locale=' + locale, { data: req.body, headers: { 'Content-Type': 'application/json' } },
        function (data, response) {
            var resData = (typeof data === "object") ? data : JSON.parse(data);

            if (response.statusCode === 401) {
                ses[thisIP].invalidLogIns++;
            }

            if (response.statusCode === 200) {
                delete ses[thisIP];
            }

            if (response.statusCode !== 200 && ses[thisIP].invalidLogIns > 2) {

                return newCaptcha(function (text, fileData) {
                    ses[thisIP].captchaText = text;
                    ses[thisIP].image = fileData;
                    resData.captcha = fileData;

                    return res.status(response.statusCode).json(resData);
                });
            } else {
                var versionInfo = getUIVersion();
                resData.uiVersion = versionInfo.version;
                resData.uiBuild = versionInfo.build;

                return res.status(response.statusCode).json(resData);
            }
        }
    );
};

var router = require('express').Router();

router.route('/')
    .get(get)
    .put(put)
    .post(post);

router.route('/captcha')
    .get(getCaptcha);

module.exports = router;
