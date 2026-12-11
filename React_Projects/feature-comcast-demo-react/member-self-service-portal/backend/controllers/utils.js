const router = require('express').Router();
const axios = require('axios');
const logger = require('log4js').getLogger();

const config = require('./../config');

router.get('/enums', async (req, res, next) => {
    try {
        let url = `${config.REST_URL}/api/v1/enums?query=${req.query.query}`;
        if (req.query.skip || req.query.skip === 0) {
            url += '&skip=' + req.query.skip;
        }
        url += '&sort=label';
        const { data } = await axios({
            url,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});


router.get('/rewardpolicies', async (req, res, next) => {
    try {
        const { data } = await axios({
            url: `${config.REST_URL}/api/v1/rewardpolicies?query=${JSON.stringify(req.query.query)}`,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/streakpolicies', async (req, res, next) => {
    try {
        const { data } = await axios({
            url: `${config.REST_URL}/api/v1/streakpolicies`,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

// Read-only: the rule documents behind streak goals (goalPolicies[].accRule),
// so the portal can see which activity a goal listens for instead of
// guessing from the goal's name. Query is passed through as-is.
router.get('/rules', async (req, res, next) => {
    try {
        const query = typeof req.query.query === 'string' ? req.query.query : JSON.stringify(req.query.query || {});
        const { data } = await axios({
            url: `${config.REST_URL}/api/v1/rules?query=${encodeURIComponent(query)}&limit=${Math.min(parseInt(req.query.limit, 10) || 100, 500)}`,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/rewards', async (req, res, next) => {
    try {
        const { data } = await axios({
            url: `${config.REST_URL}/api/v1/rewards?query=${req.query.query}`,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});


// Offer instances issued to a member (crud `offers`, the coupon-side twin of
// `rewards`): query passed through verbatim, e.g. {"member":"<id>"}.
router.get('/offers', async (req, res, next) => {
    try {
        // Pass the JSON through once, encoded: re-stringifying the string
        // (as the older routes do) makes crud ignore the filter and return
        // every member's offers.
        const query = typeof req.query.query === 'string' ? req.query.query : JSON.stringify(req.query.query || {});
        const { data } = await axios({
            url: `${config.REST_URL}/api/v1/offers?query=${encodeURIComponent(query)}`,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/locations', async (req, res, next) => {
    try {
        let url = `${config.REST_URL}/api/v1/locations?query={}`;
        if (req.query.sort || req.query.sort === 0) {
            url += '&sort=' + req.query.sort;
        }
        console.log(`Getting ${url}`);
        const { data } = await axios({
            url,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/programs', async (req, res, next) => {
    try {
        let url = `${config.REST_URL}/api/v1/programs`;
        console.log(`Getting ${url}`);
        const { data } = await axios({
            url,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/products', async (req, res, next) => {
    try {
        const query = {
            $or: [
                {
                    "ext.hideInMSSP": {
                        "$exists": false
                    }
                },
                {
                    "ext.hideInMSSP":
                        false
                }
            ]
        };
        let url = `${config.REST_URL}/api/v1/products?query=${JSON.stringify(query)}`;
        console.log(`Getting ${url}`);
        const { data } = await axios({
            url,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/other-products', async (req, res, next) => {
    try {
        const query = {
            category: req.query.category || "Hemming", // Default to "Hemming" if not provided
            subcategory: req.query.subcategory
                ? { '$nin': req.query.subcategory }
                : { '$nin': "Discount" }, // Default to excluding "Discount"
            "ext.hideInMSSP": true,
        };

        let url = `${config.REST_URL}/api/v1/products?query=${JSON.stringify(query)}`;

        if (req.query.sort || req.query.sort === 0) {
            url += '&sort=' + req.query.sort;
        }
        console.log(`Getting ${url}`);
        const { data } = await axios({
            url,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.get('/products-shipping', async (req, res, next) => {
    try {
        const query = {
            category: "Shipping",
            subcategory: {
                '$nin': "Discount"
            },
            "ext.hideInMSSP": true,
        };
        let url = `${config.REST_URL}/api/v1/products?query=${JSON.stringify(query)}`;
        if (req.query.sort || req.query.sort === 0) {
            url += '&sort=' + req.query.sort;
        }
        console.log(`Getting ${url}`);
        const { data } = await axios({
            url,
            method: 'get'
        }).catch(err => {
            throw err.response.data;
        });
        return res.json(data);
    } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
    }
});

router.post('/activity', async (req, res, next) => {
    try {

        // The loyalty ID always comes from the header. The channel defaults
        // to Web, but a caller may name the surface it is asking for (the
        // Get Benefits ranker sizes its answer per channel: Home Page, All
        // Benefits, Mobile), so a supplied srcChannelType is kept.
        const stamp = (payload) => ({
            srcChannelType: 'Web',
            ...payload,
            loyaltyID: req.headers.loyaltyid,
        });
        let url = `${config.REST_URL}/api/v1${req.url}`;
        console.log(url)
        if (req.body.length) {
            console.log(`Getting Multiple Activities ${url}`);
            const data = await Promise.all(req.body.map(payload => axios.post(`${url}`, stamp(payload)).then(response => response.data)))
            return res.json(data);
        } else {
            console.log(`Getting ${url}`);
            const { data } = await axios({
                url,
                method: 'post',
                data: stamp(req.body)
            });
            return res.json(data);
        }
    } catch (err) {
        return next(err);
    }
});


module.exports = router;