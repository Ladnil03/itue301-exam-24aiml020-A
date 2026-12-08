const NodeCache = require('node-cache');

// Shared in-memory cache instance with a 60-second TTL for read-heavy endpoints.
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
