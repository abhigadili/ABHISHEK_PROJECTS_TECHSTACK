var usersCache = {};

function setUser(key, value) {
    usersCache[key] = value;
}

function getUser(key) {
    return usersCache[key];
}

module.exports = {
    setUser,
    getUser
}