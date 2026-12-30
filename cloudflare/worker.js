export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === 'deshoppingconpau.com') return Response.redirect('https://www.deshoppingconpau.com' + u.pathname + u.search, 301);
    return env.ASSETS.fetch(req);
  }
};
