var config = {
    // RCX-Demo "Sales7" tenant - this is the correct one for this project.
    // Confirmed live: login succeeds and GET /api/v1/programs returns
    // exactly one program, "Xfinity" / "Xfinity Membership Program" - built
    // for this engagement (unlike the Nexus dev tenant's generic retail
    // "Nexus Rewards" program, which was tried first and is unrelated).
    REST_URL: process.env.REST_URL || 'https://rcx-crud.sales7.rcx-demo.lmvi.net',
    RC_REST_URL: process.env.RC_REST_URL || 'https://rcx-rc.sales7.rcx-demo.lmvi.net',
    VERSION: process.env.RLE_VERSION || '/api/v1',
    PORT: process.env.PORT || 3001,
    LOG_LEVEL: process.env.LOG_LEVEL || 'DEBUG',
    USER_NAME: process.env.USER_NAME || 'demo/kvalluru',
    USER_PASSWORD: process.env.USER_PASSWORD || '!1Password',
    // "Xfinity" / "Xfinity Membership Program" - the only program on this
    // tenant, confirmed live via GET /api/v1/programs.
    DEFAULT_PROGRAM: process.env.DEFAULT_PROGRAM || '6a8bff5b79627ccfafaa2602',
    logFormat: ":remote-addr - - \":method :url HTTP/:http-version\" :status :content-length \":referrer\" \":user-agent\" \":response-time ms\" ",
    cardName: process.env.CARD_NAME || 'Xfinity Rewards'
};

module.exports = config;