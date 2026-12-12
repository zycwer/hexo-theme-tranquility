// 生成前端本地搜索用的 search.json
// field: post | page | 空(全部)
// 正文在构建阶段剥离 HTML 并压缩空白：索引体积更小，前端加载后无需再逐篇处理
module.exports = hexo => {
  const stripHTML = hexo.extend.helper.get('strip_html');

  hexo.extend.generator.register('search', function (locals) {
    const cfg = {
      path: 'search.json',
      field: 'post',
      ...this.config.search,
      ...this.theme.config.search,
      root: this.config.root
    };
    if (!cfg.enable) return;

    const sources = [];
    if (cfg.field === 'post' || cfg.field === '') sources.push(locals.posts.sort('-date'));
    if (cfg.field === 'page' || cfg.field === '') sources.push(locals.pages);

    const res = [];
    sources.forEach(items => {
      items.each(item => {
        if (item.indexing === false) return;
        res.push({
          title: item.title || 'No Title',
          url: item.path ? cfg.root + item.path : undefined,
          content: cfg.content !== false ? plainText(stripHTML, item.content) : undefined,
          tags: pluck(item.tags, 'name'),
          categories: pluck(item.categories, 'name')
        });
      });
    });

    return { path: cfg.path, data: JSON.stringify(res) };
  });
};

// 使用渲染后的正文（item.content）而非原始 Markdown（item._content），
// 剥离标签后得到纯文本，搜索结果更干净、索引中不再包含 Markdown 记号；
// 再解码常见 HTML 实体（代码块中的 --> 、{ } 等），避免摘要出现 &gt; / &#123;
function plainText(stripHTML, html) {
  return decodeEntities(stripHTML(html || '')).replace(/\s+/g, ' ').trim();
}

// 轻量实体解码：命名实体常见集合 + 十进制/十六进制数字实体
function decodeEntities(str) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return str.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code) => {
    if (code[0] === '#') {
      const hex = code[1] === 'x' || code[1] === 'X';
      const n = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isFinite(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return named[code.toLowerCase()] || m;
  });
}

// 从 Warehouse 集合或普通数组中提取字段，统一处理两种遍历方式
function pluck(coll, key) {
  if (!coll || !coll.length) return undefined;
  const out = [];
  (coll.each || coll.forEach).call(coll, v => out.push(v[key]));
  return out;
}
