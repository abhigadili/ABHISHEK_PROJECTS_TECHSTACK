const router = require('express').Router();
const axios = require('axios');
const logger = require('log4js').getLogger();
const { validationResult } = require('express-validator');

const config = require('./../config');

router.get('/info', async (req, res, next) => {
  try {
    const loyaltyId = req.headers.loyaltyid;

    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/members/${loyaltyId}/profile?linked=true&divide=true`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    if (!data || data.length === 0 || !data[0].member) {
      throw new Error('No member data found');
    }

    const primaryMember = data[0].member;
    const purseMap = new Map(
      primaryMember.purses.map((purse) => [purse.name, purse.availBalance])
    );

    // Iterate over the remaining members and sum their purse balances
    data.slice(1).forEach((memberData) => {
      memberData.member.purses.forEach((purse) => {
        if (purseMap.has(purse.name)) {
          purseMap.set(
            purse.name,
            (purseMap.get(purse.name) || 0) + purse.availBalance
          );
        }
      });
    });

    // Update the first member's purses with the aggregated balances
    primaryMember.purses.forEach((purse) => {
      purse.availBalance = purseMap.get(purse.name) || 0;
    });
    const memberData = {
      firstName: primaryMember.firstName,
      lastName: primaryMember.lastName,
      loyaltyId,
      memberSince: primaryMember.enrollDate,
      email: primaryMember.email,
      badges: primaryMember.badges,
      tiers: primaryMember.tiers,
      daysSinceLastTransaction: 0,
      purses: primaryMember.purses,
      memberId: primaryMember._id,
      phone: primaryMember.cellPhone,
      address: primaryMember.address,
      program: primaryMember.program,
      ext: primaryMember.ext,
    };
    return res.json(memberData);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// The account switcher's roster: the `limit` most recently enrolled members
// of the program (newest first), or the members whose loyalty ID starts
// with `q`. Nothing is hard-coded on the portal side. Two crud reads: the
// loyaltyids collection (sorted, paged, prefix-searchable) and the member documents
// for names and tiers. Members outside the program are left out.
const TIER_LEVEL = (m) => { const level = m?.tiers?.[0]?.level; return level?.displayName || level?.name || null; };
router.get('/roster', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 500);
    const idQuery = { status: 'Active', primary: true };
    // Prefix match, case-insensitive: EMIL1, emil1 and Emil1 all find the same member.
    if (q) idQuery.loyaltyId = { $regex: '^' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const crudGet = (path) => axios({ url: `${config.REST_URL}/api/v1/${path}`, method: 'get' }).then((r) => r.data);
    const asList = (d) => (Array.isArray(d) ? d : d?.data ?? (d ? [d] : []));
    // One round trip: the loyalty IDs (newest first) and the program's
    // members are read together and joined here, plus crud's exact lookup
    // when a full ID was typed that the list might not carry.
    // The program is the one the member on screen belongs to (loyaltyid
    // header), read from their own record - never the DEFAULT_PROGRAM env,
    // which a deployment can set to a stale id without any other route
    // noticing. Without a header the members are read unscoped.
    const me = String(req.headers.loyaltyid || '').trim();
    const [ids, members, exact, self] = await Promise.all([
      crudGet(`loyaltyids?query=${encodeURIComponent(JSON.stringify(idQuery))}&sort=-createdAt&limit=${Math.min(limit * 2, 1000)}`),
      crudGet(`members?query=${encodeURIComponent('{}')}&limit=1000`),
      q ? Promise.any([q, q.toUpperCase(), q.toLowerCase()].filter((v, i, a) => a.indexOf(v) === i).map((v) =>
            crudGet(`members/findByLoyaltyId?query=${encodeURIComponent(JSON.stringify({ loyaltyId: v }))}`).then((d) => { if (!asList(d).length) throw new Error('no match'); return d; }),
          )).catch(() => null) : Promise.resolve(null),
      me ? crudGet(`members/findByLoyaltyId?query=${encodeURIComponent(JSON.stringify({ loyaltyId: me }))}`).catch(() => null) : Promise.resolve(null),
    ]);
    const program = asList(self).filter(Boolean)[0]?.program ?? null;
    const inProgram = (m) => !program || String(m.program) === String(program);
    // Members the program never named (crud's "Unknown Unknown" default for
    // an ID enrolled by an activity alone) are test residue, not accounts.
    const named = (m) => [m.firstName, m.lastName].some((n) => n && n.trim() && n.trim().toLowerCase() !== 'unknown');
    const byId = new Map(asList(members).filter(inProgram).map((m) => [String(m._id), m]));
    const roster = asList(ids)
      .map((x) => { const m = byId.get(String(x.memberId)); return m && named(m) ? { loyaltyId: x.loyaltyId, firstName: m.firstName || '', lastName: m.lastName || '', tier: TIER_LEVEL(m) } : null; })
      .filter(Boolean)
      .slice(0, limit);
    if (roster.length === 0 && q) {
      const m = asList(exact).filter(Boolean)[0];
      if (m && named(m) && inProgram(m)) {
        return res.json([{ loyaltyId: q, firstName: m.firstName || '', lastName: m.lastName || '', tier: TIER_LEVEL(m) }]);
      }
    }
    return res.json(roster);
  } catch (err) {
    logger.warn(`roster lookup failed: ${err.message}`);
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// Tier per loyaltyId for a list of members, in one round trip - for the
// portal's account switcher. The crud calls run in parallel here so the
// browser spends one request (not sixteen) and the member's own page load
// is never competing with it. Unknown ids are simply left out.
router.get('/tiers', async (req, res) => {
  const ids = String(req.query.loyaltyIds || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 50);
  const pairs = await Promise.all(ids.map(async (loyaltyId) => {
    try {
      const { data } = await axios({
        url: `${config.REST_URL}/api/v1/members/${loyaltyId}/profile?linked=true&divide=true`,
        method: 'get'
      });
      const level = data?.[0]?.member?.tiers?.[0]?.level;
      const name = level?.displayName || level?.name || null;
      return name ? [loyaltyId, name] : null;
    } catch (err) {
      logger.warn(`tier lookup failed for ${loyaltyId}: ${err.message}`);
      return null;
    }
  }));
  return res.json(Object.fromEntries(pairs.filter(Boolean)));
});

// The tier policy holds the real Tier Credits threshold per level (Silver 0,
// Gold 24, Platinum 84, ...) - the member's own /info response only has
// their current level, not what it takes to reach the next one.
router.get('/tierpolicy/:id', async (req, res, next) => {
  try {
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/tierpolicies/${req.params.id}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// Real services the member holds (Internet/Mobile/TV/Peacock/Home Security),
// each carrying real billing dates (ext.lastPaymentDate, nextRenewalDate) -
// replaces both the empty "Your services" list and the mocked Billing widget.
router.get('/assets', async (req, res, next) => {
  try {
    const { memberId } = req.query;
    if (!memberId) {
      const error = new Error('memberId query param is required');
      error.status = 400;
      throw error;
    }
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/memberassets?query=${encodeURIComponent(JSON.stringify({ memberId }))}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/streaks', async (req, res, next) => {
  try {
    const loyaltyId = req.headers.loyaltyid;

    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/members/${loyaltyId}/streaks`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// Looks up the loyaltyId(s) linked to a member's internal _id. Needed because
// /info requires a loyaltyId, not a member _id, and there was previously no
// way to go from one to the other short of a raw crud query.
router.get('/loyaltyids', async (req, res, next) => {
  try {
    const { memberId } = req.query;
    if (!memberId) {
      const error = new Error('memberId query param is required');
      error.status = 400;
      throw error;
    }
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/loyaltyids?query=${encodeURIComponent(JSON.stringify({ memberId }))}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/segments', async (req, res, next) => {
  try {
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/segments?limit=${req.query.limit}&query=${req.query.query}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/membersegments', async (req, res, next) => {
  try {
    const query = { member: req.query.memberId };
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/membersegments?limit=${req.query.limit}&query=${JSON.stringify(query)}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/membersegments', async (req, res, next) => {
  try {
    const payload = {
      member: req.body.memberId,
      segment: req.body.segmentId,
      ext: req.body.ext || {}
    };
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/membersegments`,
      method: 'post',
      data: payload
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.delete('/membersegments/:id', async (req, res, next) => {
  try {
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/membersegments/${req.params.id}`,
      method: 'delete'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/policyinfo', async (req, res, next) => {
  try {
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/pursepolicies${req.query.query ? `?query=${req.query.query}` : ''}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

// The member's activity feed. Read-only panel calls (PERSONALIZATION,
// Get Benefits) are excluded at the source: every portal load posts a few
// and a demo member accumulates hundreds, which the feed never shows and
// which made the read take 15s for the busiest personas. Activities with
// status Error are also excluded. Newest first.
const FEED_EXCLUDED_TYPES = ['PERSONALIZATION', 'Get Benefits'];
router.get('/activityhistories', async (req, res, next) => {
  try {
    const query = JSON.stringify({
      memberID: req.query.query,
      type: { $nin: FEED_EXCLUDED_TYPES },
      status: { $ne: 'Error' },
    });
    const { data } = await axios({
      url: `${config.RC_REST_URL}/api/v1/activityhistories?query=${encodeURIComponent(query)}&sort=-date`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/preferences', async (req, res, next) => {
  try {
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/memberpreferences${req.query.query ? `?query=${req.query.query}` : ''}`,
      method: 'get'
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/setPreferences', async (req, res, next) => {
  try {
    const payload = {
      memberId: req.body.id,
      category: "Preference",
      optedInDate: new Date().toISOString(),
      inferred: false,
      loyaltyID: req.loyaltyId,
      name: req.body.name,
      value: req.body.value,
      ext: {}
    };
    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/memberpreferences`,
      method: 'post',
      data: payload
    }).catch(err => {
      throw err.response.data;
    });
    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.delete('/deletePreferences', async (req, res, next) => {
  try {
    const { data: { member } } = await axios({
      url: `${config.REST_URL}/api/v1/memberpreferences/${req.query.query}`,
      method: 'delete'
    }).catch(err => {
      throw err.response.data;
    });

    return res.json(member);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/linkAccount', async (req, res, next) => {
  try {
    const { memberId, loyaltyId, name } = req.body;

    const payload = {
      memberId: memberId,
      primary: true,
      name: name,
      loyaltyId: loyaltyId,
      status: 'Active',
      ext: {}
    };

    const { data } = await axios({
      url: `${config.REST_URL}/api/v1/loyaltyids`,
      method: 'post',
      data: payload
    }).catch(err => {
      throw err.response.data || err.response || err;
    });

    return res.json(data);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Failed to link account' });
  }
});



module.exports = router;
