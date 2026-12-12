const htmlGenerator = require("./htmlGenerator.js");
const trqlt_tagcloud = require('./tagcloud.js');
const securityMeta = require('./securityMeta.js');

// 判断正文是否包含 TeX 公式：用于按需加载 MathJax，避免无公式文章下载体积较大的数学库。
// 先剔除代码块/行内代码，避免 shell 提示符、模板字符串中的 $ 造成误判。
function hasMath(content) {
  if (!content) return false;
  const prose = String(content)
    .replace(/<pre[\s\S]*?<\/pre>/gi, '')
    .replace(/<code[\s\S]*?<\/code>/gi, '');
  if (/\\\(|\\\[|\\begin\{/.test(prose)) return true;
  // $$...$$ 或 $...$：开头的 $ 后不能是空白/数字，减少价格写法误判
  return /\$\$[\s\S]+?\$\$|\$(?![\s\d])[^$\n]{1,200}\$/.test(prose);
}

module.exports = function (hexo) {
  hexo.extend.helper.register('htmlGenerator', htmlGenerator);
  hexo.extend.helper.register('trqlt_tagcloud', trqlt_tagcloud);
  hexo.extend.helper.register('securityMeta', securityMeta(hexo));
  hexo.extend.helper.register('hasMath', hasMath);
};
