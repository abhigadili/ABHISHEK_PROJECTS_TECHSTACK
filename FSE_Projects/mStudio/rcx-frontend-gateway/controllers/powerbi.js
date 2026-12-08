const { default: axios } = require('axios');
var config = require('../config');
const log = require('../custom-logger')('PWR-BI');
let { AuthenticationContext } = require("adal-node");

class PowerBI {
    constructor() {
        this.authToken = null;
        this.lastTokenUpdateAt = 0;
    }

    setToken(token) {
        this.authToken = token;
        this.lastTokenUpdateAt = Date.now();
    }

    async authenticate(refresh) {
        const self = this;
        if ((Date.now() - self.lastTokenUpdateAt) / 1000 > 1 * 60 * 60) { /* no update since 1 hr */
            refresh = true;
        }
        if (!refresh && self.authToken) {
            return { accessToken: self.authToken };
        }
        console.log('Refreshing power bi auth token');
        let authorityUrl = config.POWER_BI_AUTHORITY_URI;
        const authMode = config.POWER_BI_AUTHENTICATION_MODE.toLocaleLowerCase();
        if (authMode === 'masteruser') {
            log.debug('Authorizing using MasterUser');
            let context = new AuthenticationContext(authorityUrl);
            return new Promise((resolve, reject) => {
                context.acquireTokenWithUsernamePassword(
                    config.POWER_BI_SCOPE,
                    config.POWER_BI_USERNAME,
                    config.POWER_BI_PASSWORD,
                    config.POWER_BI_CLIENT_ID,
                    function (err, response) {
                        if (err) {
                            return reject(err);
                        }
                        const { accessToken } = response;
                        self.setToken(accessToken);
                        resolve(response);
                    });
            });
        } else if (authMode === 'serviceprincipal') {
            log.debug('Authorizing using ServicePrincipal');
            authorityUrl = authorityUrl.replace("common", config.POWER_BI_TENANT_ID);
            let context = new AuthenticationContext(authorityUrl);
            return new Promise((resolve, reject) => {
                context.acquireTokenWithClientCredentials(
                    config.POWER_BI_SCOPE,
                    config.POWER_BI_CLIENT_ID,
                    config.POWER_BI_CLIENT_SECRET,
                    function (err, response) {
                        if (err) {
                            return reject(err);
                        }
                        const { accessToken } = response;
                        self.setToken(accessToken);
                        resolve(response);
                    });
            });
        }
        return Promise.reject(new Error('Invalid authentication type'));
    }

    async _catchHandler(err, refreshed) {
        if (!refreshed && err.status === 401) {
            const { accessToken } = await this.authenticate(true);
            return this.getEmbedDetails({ ...opts, accessToken }, true);
        }
        return Promise.reject(err);
    }

    async getEmbedDetails(opts, refreshed) {
        const { entityType, entityId, accessToken, workspaceId } = opts || {};
        const entityDetailsUrl = `https://api.powerbi.com/v1.0/myorg/groups/${workspaceId}/${entityType}s/${entityId}`;
        const headers = {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": 'Bearer '.concat(accessToken)
        };
        return axios.get(entityDetailsUrl, {
            headers
        }).then((data) => data.data)
        .catch((err) => this._catchHandler(err, refreshed));
    }

    async getEmbedToken(opts, refreshed) {
        const { entityType, entityId, accessToken, workspaceId } = opts || {};
        const embedTokenUrl = `https://api.powerbi.com/v1.0/myorg/groups/${workspaceId}/${entityType}s/${entityId}/GenerateToken`;
        const headers = {
            "Content-Type": "application/json",
            "Authorization": "Bearer ".concat(accessToken)
        };
        const formData = {};
        return axios.post(embedTokenUrl, formData, {
            headers: headers,
        }).then((data) => data.data)
        .catch((err) => this._catchHandler(err, refreshed));
    }

    async generateEmbedToken(req) {
        const { entityId: eId, workspaceId: wsId, entityType } = req.query || {};
        let entityId = eId;
        const entities = {
            'dashboard': config.POWER_BI_DASHBOARD_ID,
            'report': config.POWER_BI_REPORT_ID
        }
        if (['dashboard', 'report'].includes(entityType)) {
            if (!entityId) {
                entityId = entities[entityType];
                if (!entityId) {
                    return { ok: false, error: new Error('Entity Id not available') };
                }
            }
        } else {
            return { ok: false, error: new Error('Invalid entityType') };
        }
        const workspaceId = wsId || config.POWER_BI_WORKSPACE_ID;
        if (!entityId) {
            return Promise.reject(new Error('Invalid entity Id'));
        }
        let result = {};
        const opts = { entityType, entityId, workspaceId };

        return this.authenticate().then((authTokenResponse) => {
            const { accessToken } = authTokenResponse || {};
            opts.accessToken = accessToken;
            return this.getEmbedDetails(opts);
        }).then((embedResponse) => {
            result = embedResponse;
            return this.getEmbedToken(opts);
        }).then((embedTokenResponse) => {
            result.EmbedToken = embedTokenResponse;
            result.type = entityType;
            return result;
        });
    }

    async generateSampleEmbedToken(req) {
        log.info('Generating sample details');
        let url = 'https://playgroundbe-bck-1.azurewebsites.net/Dashboards/SampleDashboard';
        if (req.query && req.query.entityType === 'report') {
            url = 'https://playgroundbe-bck-1.azurewebsites.net/Reports/SampleReport';
        }
        return axios.get(url);
    }
}

const powerBI = new PowerBI();

var router = require('express').Router();
router.get('/embed-data', async function (req, res, next) {
    try {
        const result = await powerBI.generateEmbedToken(req, res);
        return res.send(result);
    } catch (error) {
        return next(error);
    }
});

router.get('/report-details', async function (req, res, next) {
    try {
        const entities = JSON.parse(config.POWER_BI_REPORT_DETAILS);
        return res.send(entities);
    } catch (error) {
        return next(error);
    }
});

router.get('/sample-embed-data', async (req, res) => {
    const result = await powerBI.generateSampleEmbedToken(req);
    console.log(result);
    return res.send(result);
});

module.exports = router;
module.exports.PowerBI = PowerBI;
