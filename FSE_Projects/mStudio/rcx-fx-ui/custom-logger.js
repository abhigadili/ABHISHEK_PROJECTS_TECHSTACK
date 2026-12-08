const cls = require('@lm-org/cls');
module.exports = (categoryName) => {
    const log = require('@lm-org/log').getLogger(categoryName);
    const getUserName = () => `[user: ${((cls.get('user') && cls.get('user').login) || 'none')}] - `;
    return {
        info : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.info(getUserName() + msg, ...args);
        },
        error : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.error(getUserName() + msg, ...args);
        },
        warn : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.warn(getUserName() + msg, ...args);
        },
        debug : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.debug(getUserName() + msg, ...args);
        },
        trace : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.trace(getUserName() + msg, ...args);
        },
        fatal : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.fatal(getUserName() + msg, ...args);
        },
        inspect : function(msg, ...args) {
            if (typeof msg === 'object') {
                msg = JSON.stringify(msg);
            }
            log.inspect(getUserName() + msg, ...args);
        }
    }
}