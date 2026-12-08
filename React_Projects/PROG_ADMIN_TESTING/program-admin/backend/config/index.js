var SPECIAL_FLAGS = process.env.SPECIAL_FLAGS || '';

module.exports = {
    REST_URL: process.env.REST_URL || 'https://rcx-crud.qa.rcx-dev7.lmvi.net',
    ANALYTICS_URL: process.env.ANALYTICS_URL || 'https://a30684yvz6.execute-api.us-east-2.amazonaws.com/Prod',
    VERSION: process.env.RLE_VERSION || '/api/v1',
    PORT: process.env.PORT || 3002,
    INSTRUMENTED: process.env.INSTRUMENTED || false,
    ACTIVITY_HISTORY_MODE: process.env.ACTIVITY_HISTORY_MODE || 'Primary',
    AH_REST_COMPATIBILITY_URL: process.env.AH_REST_COMPATIBILITY_URL || '',
    ES_URL: process.env.ES_URL || 'https://vpc-rcx-dev7-qa-cmfgxrb6t7kmgo5emrqozpqyye.ap-southeast-1.es.amazonaws.com',
    ACTIVITY_LOG_ES_INDEX: process.env.ACTIVITY_LOG_ES_INDEX || 'rcx-act-history',
    
    // OKTA OAuth
    OKTA_ENABLED: process.env.OKTA_ENABLED === 'true',
    OKTA_LOGIN_URL: process.env.OKTA_LOGIN_URL || 'http://localhost',
    OKTA_CLIENT_ID: process.env.OKTA_CLIENT_ID || '0oakaqe79FJJQ93Q75d6',
    OKTA_CLIENT_SECRET: process.env.OKTA_CLIENT_SECRET || '8HfH8tcaGotivxWzNwU9B35PKYMpk_xEfzTG4Ezx',
    OKTA_REDIRECT_URI: process.env.OKTA_REDIRECT_URI || 'http://localhost/callback',
    OKTA_AUTH_URL: process.env.OKTA_AUTH_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/authorize',
    OKTA_LOGOUT_URL: process.env.OKTA_LOGOUT_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/logout',
    OKTA_TOKEN_URL: process.env.OKTA_TOKEN_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/token',
    OKTA_API_UI_KEY: process.env.OKTA_API_UI_KEY || 'The is UI and API secret',
    OKTA_AUTH_SCOPE: process.env.OKTA_AUTH_SCOPE || 'openid%20profile%20offline_access',
    // Special Flags
    UI_FLAGS: {
        disableMemberUnMerge: SPECIAL_FLAGS.includes('disableMemberUnMerge'),
        disableSearchFLName: SPECIAL_FLAGS.includes('disableSearchFLName'),
        disableSearchPhone: SPECIAL_FLAGS.includes('disableSearchPhone'),
        disableSearchEmail: SPECIAL_FLAGS.includes('disableSearchEmail'),
        mode: process.env.ACTIVITY_HISTORY_MODE || 'Current',
        decimalPrecision: process.env.DECIMAL_PRECISION || 2,
        disablePointsDivider: SPECIAL_FLAGS.includes('disablePointsDivider'),
    },
    ENV_DISPLAY_NAME: process.env.ENV_DISPLAY_NAME,
    ENV_DISPLAY_COLOR: process.env.ENV_DISPLAY_COLOR,
};
