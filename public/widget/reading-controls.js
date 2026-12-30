/* Shared controls for existing embeds and both ebook readers. */
(function () {
  var root = document.getElementById('eb-root');
  var content = document.getElementById('eb-content');
  var footer = document.getElementById('eb-page-bar');
  var toc = document.getElementById('eb-float-toc');
  if (!root || !content || !footer || !toc || document.getElementById('eb-bottom-mode')) return;
  var framed = window.parent !== window;
  var parentOffset = 0, viewHeight = window.innerHeight;
  var style = document.createElement('style');
  style.textContent = '.eb-page-bar{gap:8px;flex-wrap:wrap;padding:6px 8px 8px;box-sizing:border-box}.eb-page-bar button{min-height:44px;white-space:nowrap}.eb-scroll-tools{position:fixed;bottom:16px;right:16px;z-index:250;display:flex;gap:8px;align-items:center}.eb-scroll-tools button{position:static!important;display:block!important;min-height:44px;box-sizing:border-box;padding:8px 12px;border:1px solid #cbd5e1;border-radius:22px;background:#fff;color:#334155;font:600 13px/1.3 sans-serif;cursor:pointer;box-shadow:0 2px 8px #0001;white-space:nowrap}.eb-scroll-tools[hidden]{display:none!important}.eb-scroll-tools.eb-dark-tools button{background:#2a2a3e;color:#eee;border-color:#555}.eb-page-bar button:focus-visible,.eb-scroll-tools button:focus-visible{outline:3px solid #2563eb;outline-offset:2px}@media(max-width:360px){.eb-page-bar{gap:6px}.eb-page-bar button{padding:6px 10px}.eb-scroll-tools{right:8px;gap:6px}}';
  document.head.appendChild(style);
  function button(id, text) {
    var el = document.createElement('button');
    el.id = id; el.type = 'button'; el.textContent = text;
    el.setAttribute('aria-label', text);
    el.onclick = function () { window.ebToggleMode(); };
    return el;
  }
  footer.appendChild(button('eb-bottom-mode', '↕ 세로로 읽기'));
  var tools = document.createElement('div'); tools.className = 'eb-scroll-tools';
  toc.parentNode.insertBefore(tools, toc); tools.appendChild(toc);
  tools.appendChild(button('eb-scroll-mode', '↔ 페이지로 읽기'));
  function update() {
    tools.hidden = root.classList.contains('eb-page-mode');
    tools.classList.toggle('eb-dark-tools', root.classList.contains('eb-dark'));
  }
  update(); new MutationObserver(update).observe(root, {attributes:true, attributeFilter:['class']});
  // In a tall iframe, place the scroll controls inside the parent's visible area.
  function place() {
    if (!framed) return;
    tools.style.position = 'absolute'; tools.style.bottom = 'auto';
    tools.style.top = Math.max(0, Math.min(document.documentElement.scrollHeight - 64, parentOffset + viewHeight - 64)) + 'px';
  }
  window.addEventListener('message', function (event) {
    if (event.source !== window.parent || !event.data) return;
    var data = event.data;
    if (data.type === 'eb-viewport-height' && Number.isFinite(data.height) && data.height > 0) viewHeight = data.height;
    if (data.type === 'eb-parent-scroll' && Number.isFinite(data.viewH) && data.viewH > 0) viewHeight = data.viewH;
    if (data.type === 'eb-parent-scroll' && Number.isFinite(data.scrollY) && Number.isFinite(data.iframeTop)) parentOffset = Math.max(0, data.scrollY - data.iframeTop);
    place();
  });
  window.addEventListener('resize', function () { if (!framed) viewHeight = window.innerHeight; place(); });
  // Retain the first visible content block when changing the layout.
  var originalToggle = window.ebToggleMode;
  var serial = 0, pending;
  window.ebToggleMode = function () {
    var wasPaging = root.classList.contains('eb-page-mode');
    var top = wasPaging ? 0 : framed ? parentOffset : 0;
    var nodes = content.querySelectorAll('h1,h2,h3,p,li,blockquote,table,img');
    var bounds = root.getBoundingClientRect();
    var anchor = null;
    for (var i = 0; i < nodes.length && !anchor; i++) {
      var rects = nodes[i].getClientRects();
      for (var j = 0; j < rects.length; j++) {
        var r = rects[j];
        if (r.width > 0 && r.height > 0 && r.right > bounds.left && r.left < bounds.right && r.bottom > top + 60 && r.top < top + viewHeight) { anchor = nodes[i]; break; }
      }
    }
    if (anchor && !anchor.id) anchor.id = 'eb-reading-anchor-' + (++serial);
    clearTimeout(pending); originalToggle(); update();
    pending = setTimeout(function () {
      if (anchor && root.classList.contains('eb-page-mode') !== wasPaging) window.ebNav(anchor.id);
      place();
    }, 350);
  };
})();
