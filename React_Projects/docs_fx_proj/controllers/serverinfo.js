var config = require('../config');
var router = require('express').Router();

router.get('/', function (_req, res) {
    res.status(200).send({
        MAX_CONTROL_RATE: config.MAX_CONTROL_RATE || 4000

    });
});

module.exports = router;
