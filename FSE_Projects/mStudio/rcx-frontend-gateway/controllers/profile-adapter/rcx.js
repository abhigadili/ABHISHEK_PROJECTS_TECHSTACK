const Base = require('./base');
const config = require('../../config');
const utils = require('../../utils');
const API_URL = config.REST_URL + config.VERSION;

class RCXProfile extends Base {
    constructor(opts) {
        super({ ...opts, base: API_URL });
    }

    fetch(params) {
        let query = JSON.parse(((params && params.params && params.params.query) || '{}'));
        if (params && params.params && !query.loyaltyId && 
            (params.params.disableRCXProfileSearch && params.params.disableRCXProfileSearch === 'true')) {
            return Promise.resolve([]);
        }
        let url = query.loyaltyId ? '/members/findByLoyaltyId' : '/members';
        if (query.loyaltyId) {
            query = JSON.stringify(query);
            return this._fetch({ url, ...params, query })
            .then(mem => utils.getMemberWithQualifiedPurses(mem));
        }
        query = JSON.stringify(query);
        return this._fetch({ url, ...params, query });
    }
}

module.exports = RCXProfile;