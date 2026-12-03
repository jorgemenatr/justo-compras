/* @ds-bundle: {"format":4,"namespace":"Justos","components":[{"name":"Button"},{"name":"Badge"},{"name":"Stamp"},{"name":"MenuItem"},{"name":"InfoBlock"}]} */
(function () {
  var R = window.React, h = R.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function omit(p, keys) { var o = {}; for (var k in p) if (keys.indexOf(k) < 0) o[k] = p[k]; return o; }

  function Button(p) {
    var rest = omit(p, ['variant', 'size', 'className', 'children']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('js-btn', 'js-btn-' + (p.variant || 'primary'), 'js-btn-' + (p.size || 'md'), p.className)
    }), p.children);
  }

  function Badge(p) {
    return h('span', { className: cx('js-badge', 'js-badge-' + (p.tone || 'red'), p.className) }, p.children);
  }

  function Stamp(p) {
    return h('span', { className: cx('js-stamp', p.tone === 'blue' && 'js-stamp-blue', p.size === 'lg' && 'js-stamp-lg', p.className), role: 'img', 'aria-label': (p.top || 'Est.') + ' ' + (p.children || '2020') },
      h('span', { className: 'js-stamp-top', 'aria-hidden': 'true' }, p.top || 'Est.'),
      h('span', { className: 'js-stamp-dot', 'aria-hidden': 'true' }),
      h('span', { className: 'js-stamp-main', 'aria-hidden': 'true' }, p.children || '2020'));
  }

  function MenuItem(p) {
    return h('div', { className: cx('js-menu', p.className) },
      h('div', { className: 'js-menu-name' }, p.name, p.badge || null),
      h('div', { className: 'js-menu-price' }, p.price),
      p.description ? h('p', { className: 'js-menu-desc' }, p.description) : null);
  }

  function InfoBlock(p) {
    var lines = p.lines || ['Paseo de Montejo #437', 'Mérida, Yuc 97000', '(999) 235 9053'];
    return h('div', { className: cx('js-info', p.className) },
      h('p', { className: 'js-info-word' }, p.name || 'Justo’s'),
      h('div', { className: 'js-info-tag' }, p.tagline || 'Best sandwiches in town'),
      h('div', { className: 'js-info-foot' },
        h('address', { className: 'js-info-addr' }, lines.map(function (l, i) { return h('div', { key: i }, l); })),
        h(Stamp, { top: 'Est.' }, p.year || '2020')));
  }

  window.Justos = Object.assign(window.Justos || {}, { Button: Button, Badge: Badge, Stamp: Stamp, MenuItem: MenuItem, InfoBlock: InfoBlock });
})();
