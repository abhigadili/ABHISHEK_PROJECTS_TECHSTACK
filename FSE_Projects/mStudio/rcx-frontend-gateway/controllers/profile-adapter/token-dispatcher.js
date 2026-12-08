const axios = require('axios');
const qs = require('qs');

class TokenDispatcher {

    constructor(opts) {
        this.__TOKEN_ENDPOINT = opts.TOKEN_ENDPOINT;
        this.__CLIENT_ID = opts.CLIENT_ID;
        this.__CLIENT_SECRET = opts.CLIENT_SECRET;
        this.__CLIENT_SCOPE = opts.SCOPE;
        this.__GRANT_TYPE = opts.GRANT_TYPE;
        this.__token = null;
        this.expireTime = 0;
        this.tokenUpdatedAt = 0;
    }

    setAuthSeverToken(token) {
        this.__AUTH_SERVER_TOKEN = token;
    }

    __fetchToken() {
        return axios({
            timeout: 30000,
            method: 'post',
            url: this.__TOKEN_ENDPOINT,
            headers: { 
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            data: qs.stringify({
                'grant_type': this.__GRANT_TYPE,
                'scope': this.__CLIENT_SCOPE,
                'client_id': this.__CLIENT_ID,
                'client_secret': this.__CLIENT_SECRET
            })
        }).then((r) => r.data).then((data) => {
            if (!data || !data.access_token) {
                return Promise.reject(new Error('Unable to get client auth token'));
            }
            this.__token = data.access_token;
            this.tokenUpdatedAt = Date.now()/1000;
            this.expireTime = data.expires_in || 86400;
            return this.__token;
        }).catch(err => Promise.reject(err));
    }

    getToken() {
        if (!this.__token || (this.tokenUpdatedAt + this.expireTime) * 1000 < Date.now() - 10 * 1000) {
            return this.__fetchToken();
        } else {
            return Promise.resolve(this.__token);
        }
    }
}


module.exports = TokenDispatcher;