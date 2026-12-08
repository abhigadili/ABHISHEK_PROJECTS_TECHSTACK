const router = require('express').Router();

router.use('/rewards', require('./rewards'));
router.use('/member', require('./member'));

module.exports = router;