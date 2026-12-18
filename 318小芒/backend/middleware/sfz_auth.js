/* ============================================
 * 小芒App仿制项目 - 登录鉴权中间件
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 登录签发token(内存Map), 未携带有效token访问管理接口时拦截(401)
 * ============================================ */
const tokens = new Map(); // token -> phone

function sfz_issueToken(phone) {
  const token = 'sfz_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  tokens.set(token, phone);
  return token;
}

function sfz_authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace(/^Bearer\s+/i, '');
  if (!token || !tokens.has(token)) {
    console.error('[sfz_auth] 拦截未登录请求:', req.method, req.originalUrl);
    return res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  req.sfzPhone = tokens.get(token);
  next();
}

module.exports = { sfz_issueToken, sfz_authRequired };
