const _ = require('lodash');
const axios = require('axios');
const log = require('../../custom-logger')('BASE-PROFILE');
const config = require('../../config');

const API_URL = config.REST_URL + config.VERSION;

class Profile {
    constructor(opts = {}) {
        this.inputMap = opts.inputMap || {};
        this.base = opts.base || config.CP_API_ENDPOINT || '';
        this.outputMap = opts.outputMap || {};
    }

    /**
     *
     * @param {*} data
     * @returns Transforms data required format (only trasforms data for 1 level)
     */
    transform(source, template) {
        let payload = {};
        if (_.isEmpty(template)) {
            return source;
        }
        for (let [key, value] of Object.entries(template)) {
            if (typeof value === 'string' || (Array.isArray(value) && value.every(v => typeof v === 'string'))) {
                let tv = _.get(source, value);
                if (tv !== undefined && tv !== null) {
                    payload[key] = tv;
                }
            }
        }
        return _.isEmpty(payload) ? source : payload;
    }

    format(data) {
        return data;
    }

    /**
     *
     * @param {*} ip
     * @returns Data from client side
     */
    _fetch(ip) {
        let { url = '', params = {}, headers = {}, noBase, query, method, variables, path } = ip || {};
        let relativePath = noBase ? path : url || '/' + this.base.split('/').pop();
        url = (noBase ? '' : this.base) + url;
        if (query) {
            params = { ...params, ...{ query } };
        }
        let options = { params, headers };
        if (method === 'post') {
            log.info(`POST ${decodeURIComponent(relativePath)}`);
            return axios.post(url, {
                query,
                variables
            }, {
                headers
            })
            .then(r => {
                log.info(`POST ${decodeURIComponent(relativePath)} Status: ${r.status}`);
                return r.data;
            })
            .catch(err => {
                if (err.response && err.response.data) {
                    throw err.response.data;
                }
                throw err;
            });
        }
        log.info(`GET ${decodeURIComponent(relativePath)}`);
        return axios.get(url, options).then((r) => {
            log.info(`GET ${decodeURIComponent(relativePath)} Status: ${r.status}`);
            return r.data
        });

    }

    _getRCXProfile(url, opts) {
        let path = url;
        url = API_URL + url;
        return this._fetch({ url, ...opts, noBase: true, path});
    }

    fetch() {
        return Promise.resolve({});
    }

    getRCXProfile() {
        return Promise.resolve({});
    }

    getProfile(params) {
        return this.fetch(params);
    }
}

module.exports = Profile;
