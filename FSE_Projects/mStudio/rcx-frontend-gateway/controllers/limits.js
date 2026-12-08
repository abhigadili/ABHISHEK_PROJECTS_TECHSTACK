const moment = require('moment');
var axios = require('axios');
var config = require('../config');
const { getErrorStatus } = require('../utils');
const log = require('../custom-logger')('Limits');
var API_URL = config.REST_URL + config.VERSION;
var API_SECONDARY_URL = config.AH_REST_COMPATIBILITY_URL + config.VERSION;

var loadUserLimits = function (headers, params) {
    log.info(`GET /limits`);
    return axios.get(API_URL + '/limits/', {
        headers,
        params
    }
    ).then((data) => {
        log.info(`GET /limits Staus: ${data.status}`);
        return data.data;
    }).catch(err => {
        log.error(`GET /limits Status: ${getErrorStatus(err)}`);
        log.error(err);
        throw err;
    });
}

var getMemberHistory = function (headers, params) {
    let url = API_URL;
    if (config.ACTIVITY_HISTORY_MODE === 'Primary') {
        url = API_SECONDARY_URL;
    }
    log.info(`GET /activityhistories`);
    return axios.get(url + '/activityhistories/', {
        headers,
        params
    }
    ).then((data) => {
        log.info(`GET /activityhistories Status: ${data.status}`);
        return data.data;
    }).catch(err => {
        log.error(`GET /activityhistories Status: ${getErrorStatus(err)}`);
        log.error(err);
        throw err;
    });
}

var getRewards = function (headers, params) {
    log.info(`GET /rewards`);
    return axios.get(API_URL + '/rewards/', {
        headers,
        params
    }
    ).then((data) => {
        log.info(`GET /rewards Status: ${data.status}`);
        return data.data;
    }).catch(err => {
        log.error(`GET /rewards Status: ${getErrorStatus(err)}`);
        log.error(err);
        throw err;
    });
}

var loadLimits = function (req) {
    const headers = req.headers;
    let limits = {};
    let params = {
        fromMCP: true
    }
    return loadUserLimits(headers, params)
    .then(userLimits => {
        if (userLimits.length) {
            userLimits.forEach((limit) => {
                let limitSpec = limit.limitSpec;
                let limitTarget = limitSpec.targetSet || limitSpec.target;
                limits[`${limitSpec.scope}-${limitSpec.type}-${limitTarget}-${limitSpec.limitType}`] = limit.limitSpec.value;
            });
        }
        return limits;
    });
}

var isLimitAvailable = function (options,req) {
    log.debug('checking limits');
    var user;
    var _id = options.userId;
    const headers = req.headers;
    return new Promise((resolve,reject)=>{
        log.info('GET ' + '/users/'+ _id);
        axios.get(
            API_URL + '/users/'+ _id,
            {
                headers
            }
        )
        .then((data) => {
            log.info(`GET /users/${_id} Status: ${data.status}`);
            user = data.data;
            if (!user['limitsEnabled']) {
                return resolve(true);
            }
            let allCheck = false;

            options.value = Number(options.value);
            loadLimits(req)
            .then(userLimits => {
                if (!Object.keys(userLimits)) {
                    return resolve(true);
                };

                allCheck = Object.keys(userLimits).some(key => {
                    return key.includes(`${options.type}-All`);
                });
                let range = 'month';
                if (Object.keys(userLimits).some(x => x.match(`Month-${options.type}-${options.policyId}`) || x.match(`Month-${options.type}-All`))) {
                    range = 'month';
                } else if (Object.keys(userLimits).some(x => x.match(`Week-${options.type}-${options.policyId}`) || x.match(`Week-${options.type}-All`))) {
                    range = 'week';
                } else if (Object.keys(userLimits).some(x => x.match(`Day-${options.type}-${options.policyId}`) || x.match(`Day-${options.type}-All`))) {
                    range = 'day';
                } else {
                    // no limits available on policy
                    return resolve(true);
                }

                let activityDateRange = getDateRange(options.date, range);

                let params = {
                    query: JSON.stringify({
                        externalTxnId: { $regex: options.extTxnIdQuery + _id },
                        date: {
                            $gte: activityDateRange.from,
                            $lte: activityDateRange.to
                        },
                        status: 'Processed'
                    }),
                    select: "date,value,memberID"
                };
                let rewardParams = {
                    query: JSON.stringify({
                        createdBy: _id,
                        createdAt: {
                            $gte: activityDateRange.from,
                            $lte: activityDateRange.to
                        }
                    }),
                    select: "redmValue,member,issueValue,createdAt"
                }
                if (!allCheck && options.policyName) {
                    if (options.type === 'Reward') {
                        rewardParams.query = JSON.parse(rewardParams.query);
                        rewardParams.query.name = options.policyName;
                        rewardParams.query = JSON.stringify(rewardParams.query);
                    }
                    if (options.key) {
                        params.query = JSON.parse(params.query);
                        params.query[options.key] = options.policyName;
                        params.query = JSON.stringify(params.query);
                    }
                }
                let result = true;
                return getMemberHistory(headers, params)
                .then(activities => {
                    let rewardsPromise = Promise.resolve();
                    if (options.type === 'Reward') {
                        rewardsPromise = getRewards(headers, rewardParams);
                    }
                    return rewardsPromise
                    .then(rewards => {
                        options.limitTypes.forEach(type => {
                            if (!result) {
                                return;
                            }
                            result = handleExceedCheck(options, activities, userLimits, type, rewards);
                        });
                        return resolve(result);
                    });
                });
            });
        })
        .catch(err=> {
            if (err.isAxiosError) {
                log.info(`${err.request.method} ${err.request.path} Status: ${err.response.status}`);
            }
            return reject(err);
        });
    });
}

var handleExceedCheck = function (options, activities, userLimits, type, rewards) {
    let result = true;
    delete options.count;
    let activitiesAggregated;
    let count = false;
    let records = [];
    switch (options.type) {
        case 'Reward':
            if (type === 'MaxCountLimit') {
                records = activities;
                options.count = true;
                count = true;
            } else if (type === 'MaxIssueValuePerMemberLimit') {
                records = rewards.filter(reward => reward.member === options.memberId);
            } else if (type === 'MaxIssueValueLimit') {
                records = rewards;
            }
            activitiesAggregated = aggregateValues(records, type, count);
            break;
        case 'Purse':
            if (type === 'MaxCountLimit') {
                activitiesAggregated = aggregateValues(activities, type);
            } else if(type === 'MaxValuePerMemberLimit') {
                activities = activities.filter(activity => activity.memberID === options.memberId);
                activitiesAggregated = aggregateValues(activities, type);
            }
            break;
        case 'Coupon':
            if (type === 'MaxCountLimit') {
                activitiesAggregated = aggregateValues(activities, type, true);
                options.count = true;
            }
            break;
    }
    options.limitType = type;
    let monthlyExceeded = isRangeExceeded(activitiesAggregated, userLimits, 'Month', options);
    let weeklyExceeded = isRangeExceeded(activitiesAggregated, userLimits, 'Week', options);
    let dailyExceeded = isRangeExceeded(activitiesAggregated, userLimits, 'Day', options);
    if (
        monthlyExceeded ||
        weeklyExceeded ||
        dailyExceeded
    ) {
        result = false;
    }
    if(!result) {
        let limitExceed = monthlyExceeded ? 'Monthly' : weeklyExceeded ? 'Weekly' : 'Daily';
        log.debug(limitExceed + ' Limit Exceeded for ' + type);
    }
    return result;
}

var getDateRange = function (currentDate, windowType = 'month', returnAsString = false) {
    currentDate = currentDate ? moment(currentDate).utc() : moment().utc();
    let res = {
        from: currentDate.startOf(windowType).format('YYYY-MM-DDTHH:mm:ss.SSS'),
        to: currentDate.endOf(windowType).format('YYYY-MM-DDTHH:mm:ss.SSS')
    };
    return returnAsString ? res.from + '-' + res.to : res;
}

var aggregateValues = function (data, type, count = false) {
    let result = {};
    data.forEach((elem) => {
        let monthKey = getDateRange(elem.date || elem.createdAt, 'Month', true);
        let weekKey = getDateRange(elem.date || elem.createdAt, 'Week', true);
        let dayKey = getDateRange(elem.date || elem.createdAt, 'Day', true);
        let key = 'value';
        if (type === 'MaxIssueValueLimit' || type === 'MaxIssueValuePerMemberLimit') {
            key = 'issueValue'
        }
        // else if (type === 'MaxRedmValueLimit' || type === 'MaxRedmValuePerMemberLimit') {
        //     key = 'redmValue'
        // }
        result[monthKey] = (result[monthKey] || 0) + (count ? 1 : elem[key] || 0);
        result[weekKey] = (result[weekKey] || 0) + (count ? 1 : elem[key] || 0);
        result[dayKey] = (result[dayKey] || 0) + (count ? 1 : elem[key] || 0);
    });
    return result;
}

var isRangeExceeded = function (activitiesAggregated, userLimits, scope, options) {
    let value = userLimits[`${scope}-${options.type}-${options.policyId}-${options.limitType}`];
    let limitValue = userLimits[`${scope}-${options.type}-All-${options.limitType}`];
    if (value === undefined && limitValue === undefined) {
        return false;
    }
    let rangeKey = getDateRange(options.date, scope, true);
    if (value && limitValue) {
        value = Math.min(value, limitValue);
    } else {
        value = value | limitValue;
    }
    return Math.abs((activitiesAggregated[rangeKey] || 0) + (options.count ? 1 : options.value)) > value;
}

module.exports = isLimitAvailable
