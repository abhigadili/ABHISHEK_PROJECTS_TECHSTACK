const config = require('./config');
const cls = require('@lm-org/cls');

const getHeaders = (req) => {
  let rId;
  if (cls.ns && cls.ns.active) {
    rId = cls.getRequestId()
  }
  const headers = {
    'accept': 'application/json',
    'Content-Type': 'application/json'
  };
  if (rId) {
    headers['X-Request-ID'] = cls.getRequestId();
  }
  if (req?.headers?.['x-app-name']) {
    headers['x-app-name'] = req?.headers?.['x-app-name'] || "";
  }
  if (req && req.headers && (req.headers.authorization || req.headers.Authorization)) {
    headers['Authorization'] = (req.headers.authorization || req.headers.Authorization);
  }
  if (config.SPECIAL_FLAGS.indexOf('useMiddlewareURL') !== -1) {
    headers['x-replay-from-bc'] = config.X_REPLAY_FROM_BC;
    if (config.OKTA_ENABLED) {
      headers['x-rcx-crud-okta'] = true;
    }
  }
  return headers;
}

const getErrorStatus = function(err) {
  return err.isAxiosError ? err.response && err.response.status : (err.status || 500);
}
const getMemberWithQualifiedPurses = function(member) {
	if (Array.isArray(member) && !member.length) {
		return member;
	}
	const membersArray = member && Array.isArray(member) ? member : [member];
	membersArray.forEach(member => {
		let qualifiedPurses = [];
		member.purses.forEach((purse) => {
			let pursePolicy = (purse.policyId && purse.policyId.group) ? purse.policyId: '';
			if (pursePolicy) {
				if (new Date(pursePolicy.periodStartDate).getTime() <= new Date().getTime() &&
					new Date(pursePolicy.periodEndDate).getTime() >= new Date().getTime()
				) {
					purse.name = pursePolicy.group;
					qualifiedPurses.push(purse);
				}    
			} else {
				qualifiedPurses.push(purse);
			}
		});
		member.purses = qualifiedPurses;
	});
	return member;
}

const getQualifiedPolicies = function(pursePolicies) {
  let qualifiedPolicies = [];
  pursePolicies = pursePolicies && Array.isArray(pursePolicies) ? pursePolicies : [pursePolicies];
  pursePolicies.forEach(policy => {
    if (policy && policy.group) {
      if (new Date(policy.periodStartDate).getTime() <= new Date().getTime() &&
        new Date(policy.periodEndDate).getTime() >= new Date().getTime()
      ) {
        qualifiedPolicies.push(policy);
      }    
    } else {
      qualifiedPolicies.push(policy);
    }
  });
  return qualifiedPolicies;
}

module.exports = {
  getHeaders,
  getErrorStatus,
  getMemberWithQualifiedPurses,
  getQualifiedPolicies
}
