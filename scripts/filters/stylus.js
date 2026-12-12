module.exports = hexo => {
  // 默认压缩 CSS 产物（省去注释与空白，体积约降 20%）。
  // stylus 渲染器在 stylus:renderer 过滤器之后才读取 config.stylus.compress，
  // 因此只能写入站点配置；用户显式配置 compress 时以用户为准。
  hexo.extend.filter.register('after_init', () => {
    hexo.config.stylus = Object.assign({ compress: true }, hexo.config.stylus);
  });

  hexo.extend.filter.register('stylus:renderer', function (style) {
    // url_for 只读取 this.config 与 this.path；绑定 hexo 实例时 path 为 undefined，
    // relative_link: true 下会走 relative_url(undefined, path) 崩溃，故绑定带 path 的中性对象
    const url_for = hexo.extend.helper.get('url_for').bind({ config: hexo.config, path: '/' });
    style
      .define('url_for', function (data) {
        return url_for(data.val);
      });
  });
};
