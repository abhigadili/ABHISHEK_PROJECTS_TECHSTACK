var config = {
    REST_URL: process.env.REST_URL || 'http://localhost:3003',
    VERSION: process.env.RLE_VERSION || '/api/v1',
    PORT: process.env.PORT || 8080,
    SPECIAL_FLAGS: process.env.SPECIAL_FLAGS || '',
    FX_METADATA_URL: process.env.FX_METADATA_URL || '',

    // OKTA OAuth
    OKTA_ENABLED: process.env.OKTA_ENABLED === 'true',
    OKTA_LOGIN_URL: process.env.OKTA_LOGIN_URL || 'https://rcx-frontendgateway.sales7.rcx-demo.lmvi.net',
    OKTA_CLIENT_ID: process.env.OKTA_CLIENT_ID || '0oaqpt7d36GvGAPZ25d7',
    OKTA_CLIENT_SECRET: process.env.OKTA_CLIENT_SECRET || 'GIrqMsxoptlp7LfztdZeLURg6qAwIehJkZ2k_C7TLEQvp567PkFqvUyBvo5ElCy-',
    OKTA_REDIRECT_URI: process.env.OKTA_REDIRECT_URI || 'https://rcx-frontendgateway.sales7.rcx-demo.lmvi.net/callback',
    OKTA_AUTH_URL: process.env.OKTA_AUTH_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/authorize',
    OKTA_LOGOUT_URL: process.env.OKTA_LOGOUT_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/logout',
    OKTA_TOKEN_URL: process.env.OKTA_TOKEN_URL || 'https://dev-57871111.okta.com/oauth2/default/v1/token',
    OKTA_API_UI_KEY: process.env.OKTA_API_UI_KEY || 'The is UI and API secret',
    OKTA_USER_NAME: process.env.OKTA_USER_NAME || 'access_token:sub',
    OKTA_AUTH_SCOPE: process.env.OKTA_AUTH_SCOPE || 'openid%20profile%20offline_access',
    OKTA_POST_LOGOUT_REDIRECT_URI: process.env.OKTA_POST_LOGOUT_REDIRECT_URI || 'https://rcx-mstudio.sales7.rcx-demo.lmvi.net',
    OKTA_TOKEN_FOR_CRUD: process.env.OKTA_TOKEN_FOR_CRUD || 'access_token',
    OKTA_CONTENT_SP: process.env.OKTA_CONTENT_SP || 
              "https://*.lightning.force.com,https://*.visualforce.com,https://*.develop.vf.force.com",
    OKTA_TOKEN_EXPIRATION_BUFFER: parseInt(process.env.OKTA_TOKEN_EXPIRATION_BUFFER || 120), // in 120 seconds

    JWT_SECRET: process.env.JWT_SECRET || 'My s3cret SECRET pass phrase!', //my***secret
    JWT_PL_SECRET: process.env.JWT_PL_SECRET || 'My payload secret pass phrase', //my*****pl***secret
    JWT_SALT: process.env.JWT_SALT || 'p3pper',
    FX_ROLE_PATTERN: process.env.FX_ROLE_PATTERN || 'FX_,FX-',
    MAX_CONTROL_RATE: process.env.MAX_CONTROL_RATE || 4000, // default to ~66 TPS
    TEMPLATE_TEST_FILE_SIZE: process.env.TEMPLATE_TEST_FILE_SIZE || 100, // max file upload size is 100 KB
    INTEGRARTION_FILE_SIZE: process.env.INTEGRARTION_FILE_SIZE || 25600, // max file upload size is 25 MB

    PROXY_URL: process.env.PROXY_URL || 'https://rcx-sei-proxy.qa.rcx-dev7.lmvi.net',
    STREAKS_GRAPH_API: process.env.STREAKS_GRAPH_API || 'https://rcx-streaks.dev.rcx-sei.lmvi.net/graphql',
    ACTIVITY_HISTORY_MODE: process.env.ACTIVITY_HISTORY_MODE || 'Primary',
    AH_REST_COMPATIBILITY_URL: process.env.AH_REST_COMPATIBILITY_URL || 'http://localhost:3001',
    ES_URL: process.env.ES_URL || 'http://elasticsearch:9200',
    ACTIVITY_LOG_ES_INDEX: process.env.ACTIVITY_LOG_ES_INDEX || 'rcx-act-history',
    TIERHISTORY_LOG_ES_INDEX: process.env.TIERHISTORY_LOG_ES_INDEX || 'rcx-tier-sync',
    ACCRUALS_LOG_ES_INDEX: process.env.ACCRUALS_LOG_ES_INDEX || 'rcx-accruals',
    MAX_DATE_RANGE_DAYS: process.env.MAX_DATE_RANGE_DAYS || 30,
    CSV_MAX_DATE_RANGE_DAYS: process.env.CSV_MAX_DATE_RANGE_DAYS || 180,
    MEMBER_ALERT: 'false', // process.env.MEMBER_ALERT
    ACTIVITY_HISTORY_QUERY_LIMIT: process.env.ACTIVREST_URLITY_HISTORY_QUERY_LIMIT || 501,
    CTL_GROUPS: process.env.CTL_GROUPS || 'TestGroup',
    OFFERS_MAX_DATE_RANGE_DAYS: process.env.OFFERS_MAX_DATE_RANGE_DAYS || 30,

    /* Power BI Analytics ---> not-required as per mcp config */
    POWER_BI_AUTHENTICATION_MODE: process.env.POWER_BI_AUTHENTICATION_MODE || 'serviceprincipal',
    POWER_BI_AUTHORITY_URI: process.env.POWER_BI_AUTHORITY_URI || 'https://login.microsoftonline.com/common/',
    POWER_BI_SCOPE: process.env.POWER_BI_SCOPE || 'https://analysis.windows.net/powerbi/api',
    POWER_BI_API_URL: process.env.POWER_BI_API_URL || 'https://api.powerbi.com/',
    POWER_BI_TENANT_ID: process.env.POWER_BI_TENANT_ID || '',
    POWER_BI_CLIENT_ID: process.env.POWER_BI_CLIENT_ID || '',
    POWER_BI_CLIENT_SECRET: process.env.POWER_BI_CLIENT_SECRET || '',
    POWER_BI_USERNAME: process.env.POWER_BI_USERNAME || '',
    POWER_BI_PASSWORD: process.env.POWER_BI_PASSWORD || '',
    POWER_BI_WORKSPACE_ID: process.env.POWER_BI_WORKSPACE_ID || '',
    POWER_BI_DASHBOARD_ID: process.env.POWER_BI_DASHBOARD_ID || '',
    POWER_BI_REPORT_ID: process.env.POWER_BI_REPORT_ID || '',
    POWER_BI_REPORT_DETAILS: process.env.POWER_BI_REPORT_DETAILS || '[]',

    CP_APP: process.env.CP_APP || 'RCX',       //not-required as per mcp config
    CP_API_ENDPOINT: process.env.CP_API_ENDPOINT || '', //Required for Green
    
    /* MGM Keys ---> not-required as per mcp config */
    MGM_CP_TOKEN_ENDPOINT: process.env.MGM_CP_TOKEN_ENDPOINT || '',
    MGM_CP_CLIENT_ID: process.env.MGM_CP_CLIENT_ID || '',
    MGM_CP_CLIENT_SECRET: process.env.MGM_CP_CLIENT_SECRET || '',
    MGM_CP_CLIENT_SCOPE: process.env.MGM_CP_CLIENT_SCOPE || '',
    MGM_CP_GRANT_TYPE: process.env.MGM_CP_GRANT_TYPE || 'client_credentials',
    MCP_PLATFORM: process.env.MCP_PLATFORM || '',
    MIDDLEWARE_URL: process.env.MIDDLEWARE_URL || '',

     /* SFTP Keys ---> not-required as per mcp config */
    SFTP_URL: process.env.SFTP_URL || '',
    SFTP_USERNAME: process.env.SFTP_USERNAME || 'mcpuser',
    SFTP_KEY: process.env.SFTP_KEY || '',
    SFTP_GFT_DIR: process.env.SFTP_GFT_DIR || './rcx-mgm-group-force-tier',
    SFTP_GTC_DIR: process.env.SFTP_GTC_DIR || './rcx-mgm-group-tc',
    SFTP_GRP_DIR: process.env.SFTP_GRP_DIR || './rcx-mgm-group-rp',

    //Replay Flags
    X_REPLAY_FROM_BC: process.env.X_REPLAY_FROM_BC || false       //not-required as per mcp config
};

module.exports = config;
