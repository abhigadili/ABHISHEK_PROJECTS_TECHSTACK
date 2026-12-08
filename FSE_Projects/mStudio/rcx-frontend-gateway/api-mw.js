const { match: p2r } = require('path-to-regexp')
const config = require('./config');
const axios = require('axios');
const { getHeaders } = require('./utils');
const log = require('./custom-logger')('API-MW');
const match = (p) => {
  return p2r(p, { decode: decodeURIComponent });
}

const API_URL = config.REST_URL + config.VERSION;
const routes = {
  get: {
    preset: new Set([
      '/pursepolicies',
      '/rewardpolicies',
      '/segments',
      '/profile',
      '/clientProfile',
      '/members',
      '/findByLoyaltyId',
      '/loyaltyids',
      '/streakpolicies',
      '/accounts',
      '/rewards',
      '/offers',
      '/notes',
      '/tierhistories',
      '/membersegments',
      '/memberpreferences',
      '/activityhistories',
      '/activityhistories/count',
      '/rewardusagehistories',
      '/activity/log',
      '/users',
      '/products',
      '/locations',
      '/enums',
      '/tierpolicies',
      '/logout',
      '/limits',
      '/acl/permissions',
      '/getfiles',
      '/downloadfile',
      '/streakhistories',
      '/streakeventlogs',
      '/aggregatepolicies',
      '/dailyaggregates',
      '/weeklyaggregates',
      '/monthlyaggregates',
      '/quarterlyaggregates',
      '/halfyearlyaggregates',
      '/yearlyaggregates',
      '/lifetimeaggregates',
      '/programs',
      '/mergehistories',
      '/accrualitems',
      '/rules',
      '/mcpuideployedconfigs'
    ]),
    dynamic: [
      match('/members/:memberId'),
      match('/members/:memberId/offers'),
      match('/tierhistory/:tierId/log'),
      match('/downloadfile/:filename'),
      match('/accruals/:activityId/log'),
      match('/members/:loyaltyId/profile'),
      match('/mergetrail/:survivorId')
    ]
  },
  patch: {
    preset: new Set([
      '/myaccount'
    ]),
    dynamic: [
      match('/members/:memberId'),
      match('/crmprofiles/:memberId'),
      match('/accounts/:accountId'),
      match('/loyaltyids/:loyaltyId')
    ]
  },
  post: {
    preset: new Set([
      '/membersegments',
      '/myaccount/change-password',
      '/notes',
      '/activity',
      '/checkdiscreet',
      '/submitfile',
      '/fastlink/loyaltyid',
      '/accounts',
      '/accounts/unlink',
      '/members/enroll',
      '/loyaltyids'
    ]),
    dynamic: [
      match('/activity/:memberId/cancel/:activityId/:originalMemberId'),
      match('/members/:survivorId/merge/:victimId'),
      match('/members/unmerge/:survivorId')
    ]
  },
  delete: {
    dynamic: [
      match('/membersegments/:id')
    ]
  }
};

const isMatch = (routes, url) => {
  const { preset, dynamic = [] } = routes;
  if (preset && preset.has(url)) {
    return true;
  }
  for (let path of dynamic) {
    let status = path(url);
    if (status !== false) {
      return true;
    }
  }
  return false;
};

const isActivityAllowed = (req) => {
  const url = `${API_URL}/acl/permissions`;
  const headers = getHeaders(req);
  const body = req.body;
  const query = req.query;
  const obj = {
    activityAllowed: false
  };
  return axios.get(url, { headers }).then((response) => {
    const data = response.data;
    if (response.status !== 200 || !data || !data.permissions) {
      return obj;
    }
    const perms = data.permissions;
    if (!perms['Activity'] || !perms['Activity'].create) {
      return obj;
    }
    const { type, memberID, loyaltyID } = body;
    const permMap = {
      'RP Adjustment': 'MCP_ACT_Adjust_Balances',
      'TC Adjustment': 'MCP_ACT_Adjust_Balances',
      'Set Tier': 'TierAdjustment',
      'NGL Adjustment': 'MCP_ACT_Adjust_Receipts',
      'Comp Post': 'MCP_ACT_Issue_Comp',
      'Comp Void-Active': 'MCP_ACT_Void_Active_Reward',
      'Comp Void-Redeemed': 'MCP_ACT_Void_Redeemed_Reward'
    };
    const { status } = query || {};
    let permKey = type;
    if (status) {
      permKey = [type, status].join('-');
      delete query.status;
    }
    const permType = permMap[permKey];
    if (!permType) {
      obj.activityAllowed = true;
      return obj;
    }
    let memberKey = loyaltyID ? 'loyaltyID' : 'memberID';
    let actBy = loyaltyID ? loyaltyID : memberID;

    if (config.SPECIAL_FLAGS.indexOf('memberAlertsPermOverlays') === -1) {
      return { activityAllowed: perms[permType] ? perms[permType].update : false };
    }
    log.info(`Posting MCP Perms activity for ${memberKey} - ${actBy}`);
    return axios.post(`${API_URL}/activity?persist=false`, {
      type: 'MCP Perms',
      srcChannelType: 'MCP',
      srcChannelID: 'Corporate',
      currencyCode: 'USD',
      date: new Date(),
      value: 0,
      [memberKey]: actBy
    }, { headers }).then((response) => {
      if (response.status !== 200) {
        return obj;
      }
      const activity = response.data;
      const memberPerms = (activity && activity.data && activity.data.permOverlay) || {};
      Object.assign(perms, memberPerms);
      if (memberPerms) {
        const perm = perms[permType];
        if (perm) {
          obj.activityAllowed = perm.update;
          return obj;
        }
      }
      return obj;
    });
  }).catch((e) => {
    log.error(`Error while checking activity permissions -`, e.response.data);
    obj.error = e.response.data;
    return obj;
  });
};

module.exports = (req, res, next) => {
  let url = req.url.split('?')[0];
  log.info(`req-->header-->x-app-name: ${req.headers?.['x-app-name']}...`);
  url = url.slice('-1') === '/' ? url.slice(0, -1) : url;
  const method = req.method.toLowerCase();
  if (req.headers?.['x-app-name'] === 'mcp') {
    const isRouteMatch = isMatch(routes[method], url);
    if (!isRouteMatch) {
      log.error(`${url} match not found`);
      return res.status(404).send();
    }
    log.trace(`${url} match found`);
  }
  
  if (url === '/activity') {
    return isActivityAllowed(req).then((result) => {
      if(result.error){
        return res.status(result.error.status || 400).send(result.error);
      }
      if (!result.activityAllowed) {
        log.error('Activity permissions check failed');
        return res.status(403).send();
      }
      return next();
    }).catch(next);
  }
  return next();
}
