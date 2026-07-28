// Dynamic config — extends app.json with runtime env vars.
// app.config.js takes precedence over app.json when both exist.
const base = require('./app.json')

module.exports = {
  ...base.expo,
  extra: {
    ...base.expo.extra,
    revenuecatApiKey: process.env.REVENUECAT_API_KEY,
    // Comma-separated emails granted Pro for free (internal/VIP access).
    vipAccess: process.env.VIP_ACCESS,
    posthogProjectToken: process.env.POSTHOG_PROJECT_TOKEN,
    posthogHost: process.env.POSTHOG_HOST,
  },
}
