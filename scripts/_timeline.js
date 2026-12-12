// 时间线：从文章聚合，文章 front-matter 含 timeline 字段（值为 items 中的 name）即展示
module.exports = hexo => {
  hexo.locals.set('timelineData', () => {
    const url_for = hexo.extend.helper.get('url_for').bind(hexo);
    const cfg = hexo.theme.config.timeline;
    if (!cfg || !cfg.enable) return {};

    const items = cfg.items;
    if (!items || !Array.isArray(items)) return {};
    const types = items.map(item => item && item.name).filter(Boolean);
    const order = cfg.order ? 'date' : '-date';
    // 图标按 name 预建映射，避免逐篇文章线性查找 items；未配置图标时留空
    const iconByName = {};
    items.forEach(item => { if (item && item.name) iconByName[item.name] = item.icon || ''; });
    const iconOf = type => iconByName[type] ? url_for(iconByName[type]) : '';

    const posts = hexo.locals.get('posts').sort(order)
      .filter(post => types.includes(post.timeline))
      .map(p => ({
        title: p.title,
        path: url_for(p.path),
        icon: iconOf(p.timeline),
        type: p.timeline,
        date: formatDate(p.date)
      }));

    return { types, posts };
  });
};

// Hexo 的文章日期是 moment 对象（自带 format）；兼容 Date/字符串输入
function formatDate(d) {
  if (d && typeof d.format === 'function') return d.format('YYYY-MM-DD');
  const date = d instanceof Date ? d : new Date(d);
  if (isNaN(date.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}
