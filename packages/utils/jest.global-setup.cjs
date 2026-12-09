/**
 * Pins the process time zone so the daylight-saving and midnight tests are
 * strict on every machine (CI runs on UTC). Runs before any test worker is
 * spawned, so workers inherit it.
 */
module.exports = async () => {
  process.env.TZ = 'Asia/Jerusalem';
};
