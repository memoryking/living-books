// Keep Imweb authoritative DNS: Pages accepts an external subdomain CNAME.
export default {
  fetch(request, env) {
    return env.EBOOK.fetch(request);
  },
};
