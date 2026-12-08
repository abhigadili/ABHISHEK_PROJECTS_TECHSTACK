const Base = require('./base');
const _ = require('lodash');
const log = require('../../custom-logger')('MGM-PROFILE');
const TokenDispatcher = require('./token-dispatcher');
const config = require('../../config');
const moment = require('moment');
const utils = require('../../utils');
const SIZE = 500;

class MGMProfile extends Base {
    constructor(opts) {
        super(opts)
        this.inputMap = {
            mLifeId: 'loyaltyId',
            firstName: 'firstName',
            lastName: 'lastName',
            phoneNumber: 'cellPhone',
            dateOfBirth: 'dob',
            emailAddress: 'email',
            city: 'city',
            stateCd: 'state',
            postalCd: 'zipCode',
            countryCd: 'country'
        }
        this.outputMap = {
            gender: 'gender',
            firstName: 'firstName',
            lastName: 'lastName',
            cellPhone: 'phoneNumber',
            dob: 'dateOfBirth',
            city: 'city',
            state: 'stateCd',
            address: 'addressLineOne',
            email: 'emailAddress',
            zipCode: 'postalCd',
            country: 'countryCd'
        }
    }

    __getToken() {
        return MGMProfile.__tokenDispatcher.getToken();
    }

    format(data, opts) {
        const { searchResults = [], resultCount = 0, resultMessage } = data || {};
        let RCX_DATA = {};
        let datastore = [];
        let dp = 0;
        let hasClientID = opts.mLifeId ? true : false;
        if (searchResults && resultCount) {
            for (let row of searchResults) {
                let doc = this.transform(row, this.outputMap);
                datastore[dp] = doc;
                RCX_DATA[row.mLifeId] = dp;
                dp += 1;
            }
        }
        return { resultCount, results: RCX_DATA, datastore, hasClientID, resultMessage };
    }

    clean(data) {
        const { results, datastore } = data || {};
        if (results && datastore.length > 0) {
            return [... new Set(Object.values(results))].map(i => data.datastore[i]);
        }
        return [];
    }

    getClientProfile(params) {
        const { params: qp = {} } = params;
        let query = {};
        try {
            query = JSON.parse((qp && qp.query) || '{}');
        } catch (error) {
            return Promise.reject(new Error('Invalid query'));
        }
        const opts = this.transform(query, this.inputMap);
        if (opts.dateOfBirth) {
            opts.dateOfBirth = moment(opts.dateOfBirth).format('yyyy-MM-DD');
        }
        if (opts.mLifeId) {
            opts.mLifeId = Number(opts.mLifeId);
        }
        let url = '';
        log.debug('mgm profile fetch options %o', opts);
        let hasToken = false;
        return this.__getToken().then((token) => {
            hasToken = true;
            return this._fetch({
                url, params: opts, headers: {
                    Authorization: `Bearer ${token}`,
                    'apollographql-client-name': config.MGM_CP_CLIENT_ID,
                    'Content-Type': 'application/json'
                },
                method: 'post',
                query: `query CustomerSearch($input: CustomerSearchInput!) {
                    customerSearch(input: $input) {
                        resultCount
                        resultMessage {
                            id
                            value
                        }
                        searchResults {
                            addressLineOne
                            city
                            countryCd
                            dateOfBirth
                            emailAddress
                            firstName
                            gender
                            guestId
                            lastName
                            phoneNumber
                            postalCd
                            stateCd
                            mLifeId
                        }
                    }
                }`,
                variables: {
                    input: opts
                }
            }).then((data) => {
                if (data.errors && data.errors.length) {
                    return Promise.reject(data.errors[0]);
                }
                return this.format(data.data && data.data.customerSearch, opts);
            });
        }).catch((e) => {
            log.error(`Error while fetching ${hasToken ? 'client profile' : 'client auth token'} - ${JSON.stringify(e)}`);
            return Promise.reject(e);
        });
    }

    fetch(params) {
        return this.getClientProfile(params)
            .then((data) => this.getRCXProfile(data, params))
            .then((data) => this.mergeProfile(data))
            .catch(err => Promise.reject(err));
    }

    _filterRCXData(records, filterPurses) {
        let mcMap = {};
        for (let [ix, record] of Object.entries(records)) {
            const {memberId: member, primary} = record;
            const {_id: mId} = member || {};
            if (!mId) {
                continue;
            }
            if (filterPurses && member) {
                record.memberId = utils.getMemberWithQualifiedPurses(member)
            }
            if (mId in mcMap) {
                if (!primary) {
                    continue;
                }
                let mptr = mcMap[mId];
                if (records[mptr].primary) {
                    continue;
                }
                mcMap[mId] = ix;
            } else {
                mcMap[mId] = ix;
            }
        }
        return Object.values(mcMap).map(ix => records[ix]);
    }

    getRCXProfile(data, opts) {
        let filterPurses;
        if (opts && opts.params && opts.params.query) {
            let optsQuery = JSON.parse(opts.params.query || '{}');
            filterPurses = optsQuery.loyaltyId ? true : false;
        }
        const { results: clientData, ...rest } = data;
        const { params, ...restOpts } = opts || {};
        const loyaltyIds = Object.keys(clientData);
        if (loyaltyIds.length === 0) {
            return { rcxData: [], clientData, ...rest };
        }
        const query = { loyaltyId: { $in: loyaltyIds } };
        let populate = [];
        const select = '-events';
        if (params) {
            if (params.populate) {
                populate = JSON.parse(opts.params.populate);
            }
            populate = [
                { path: 'memberId', populate: populate, select: opts.params.select || '' }
            ]
        }
        const rcxOpts = {
            params: {
                ...opts.params,
                ...{
                    query,
                    populate: JSON.stringify(populate),
                    select
                }
            },
            ...restOpts
        };
        return this._getRCXProfile('/loyaltyids', rcxOpts).then((rcxData) => {
            const filteredRCXData = this._filterRCXData(rcxData, filterPurses);
            return { rcxData: filteredRCXData, clientData, ...rest };
        }).catch(err => Promise.reject(err));
    }

    mergeProfile(data) {
        const { rcxData = [], clientData, datastore = [], ...rest } = data;
        const results = rcxData.map(row => {
            const { loyaltyId, memberId: member } = row || {};
            if (!member) {
                return;
            }
            const dp = clientData[loyaltyId];
            let crow = { ...(datastore[dp] || {}), loyaltyId } || { loyaltyId };
            for (let [key, value] of Object.entries(crow)) {
                _.set(member, key, value);
            }
            return member;
        }).filter(m => m);
        return { results, ...rest, rcxCount: results.length };
    }
}

MGMProfile.__tokenDispatcher = new TokenDispatcher({
    TOKEN_ENDPOINT: config.MGM_CP_TOKEN_ENDPOINT,
    CLIENT_ID: config.MGM_CP_CLIENT_ID,
    CLIENT_SECRET: config.MGM_CP_CLIENT_SECRET,
    SCOPE: config.MGM_CP_CLIENT_SCOPE,
    GRANT_TYPE: config.MGM_CP_GRANT_TYPE
});

module.exports = MGMProfile;
