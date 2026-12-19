const WINDOW = 15 * 60 * 1000;
const MAX_FAILS = 6;
const fails = new Map();

function limited(ip) {
  const f = fails.get(ip);
  if (!f) return 0;
  if (Date.now() > f.reset) {
    fails.delete(ip);
    return 0;
  }
  return f.n >= MAX_FAILS ? Math.ceil((f.reset - Date.now()) / 60000) : 0;
}

function addFail(ip) {
  const f = fails.get(ip);
  if (!f || Date.now() > f.reset) fails.set(ip, { n: 1, reset: Date.now() + WINDOW });
  else f.n += 1;
}

const clear = (ip) => fails.delete(ip);

module.exports = { WINDOW, MAX_FAILS, limited, addFail, clear };
