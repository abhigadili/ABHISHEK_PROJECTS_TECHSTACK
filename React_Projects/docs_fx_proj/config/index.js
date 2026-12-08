var config = {
    REST_URL: process.env.REST_URL || 'http://localhost:3000',
    REST_API_URL: process.env.REST_URL || 'http://localhost:8080',
    // RC_REST_URL:'http://localhost:3000/api/',
    VERSION: process.env.RLE_VERSION || '/api/v1',
    PORT: process.env.PORT || 8080,
    SPECIAL_FLAGS: process.env.SPECIAL_FLAGS || '',
    FX_METADATA_URL: process.env.FX_METADATA_URL || 'http://localhost:3003',
    // OKTA OAuth
    OKTA_ENABLED: process.env.OKTA_ENABLED === 'true',
    OKTA_LOGIN_URL: process.env.OKTA_LOGIN_URL || 'http://localhost:8080',
    OKTA_CLIENT_ID: process.env.OKTA_CLIENT_ID || '0oax7z15d54AKEl8I5d6',
    OKTA_CLIENT_SECRET: process.env.OKTA_CLIENT_SECRET || 'mRjePIcztEHfP2G_H3iZoDQhX4wU6fAgV3gB0bX0',
    OKTA_REDIRECT_URI: process.env.OKTA_REDIRECT_URI || 'http://localhost:8080/callback',
    OKTA_AUTH_URL: process.env.OKTA_AUTH_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/authorize',
    OKTA_LOGOUT_URL: process.env.OKTA_LOGOUT_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/logout',
    OKTA_TOKEN_URL: process.env.OKTA_TOKEN_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/token',
    OKTA_API_UI_KEY: process.env.OKTA_API_UI_KEY || 'The is UI and API secret',
    OKTA_USER_NAME: process.env.OKTA_USER_NAME || 'access_token:sub',
    OKTA_AUTH_SCOPE: process.env.OKTA_AUTH_SCOPE || 'openid%20profile%20offline_access',

    JWT_SECRET: process.env.JWT_SECRET || 'mysecret',
    JWT_PL_SECRET: process.env.JWT_PL_SECRET || 'myplsecret',
    JWT_SALT: process.env.JWT_SALT || 'p3pper',
    FX_ROLE_PATTERN: process.env.FX_ROLE_PATTERN || 'FX_,FX-',
    MAX_CONTROL_RATE: process.env.MAX_CONTROL_RATE || 4000
 
};
 
module.exports = config;
 