// POST /api/qna-admin { pw, action: 'check' | 'reply' | 'delete' | 'deleteReply', id, rid, body }
// 비밀번호는 Vercel 환경변수 QNA_ADMIN_PASSWORD 에 있다(대시보드에서 바꿀 수 있다).
const crypto = require('crypto');
const { addReply, removePost, removeReply, clean, readBody } = require('./_qna-store');

const same = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};
const ID = /^[a-z0-9]{6,30}$/;

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end(JSON.stringify({ error: 'method' }));
  try {
    const b = await readBody(req);
    const pw = process.env.QNA_ADMIN_PASSWORD;
    if (!pw || !b.pw || !same(b.pw, pw)) {
      await new Promise((r) => setTimeout(r, 600));
      return res.status(401).end(JSON.stringify({ error: '비밀번호가 맞지 않습니다.' }));
    }
    if (b.action === 'check') return res.status(200).end(JSON.stringify({ ok: true }));
    if (!ID.test(String(b.id || ''))) return res.status(400).end(JSON.stringify({ error: 'id' }));
    if (b.action === 'reply') {
      const body = clean(b.body, 3000);
      if (!body) return res.status(400).end(JSON.stringify({ error: '답변을 적어 주세요.' }));
      return res.status(200).end(JSON.stringify({ ok: true, reply: await addReply(b.id, body) }));
    }
    if (b.action === 'delete') {
      return res.status(200).end(JSON.stringify({ ok: true, removed: await removePost(b.id) }));
    }
    if (b.action === 'deleteReply') {
      if (!ID.test(String(b.rid || ''))) return res.status(400).end(JSON.stringify({ error: 'rid' }));
      return res.status(200).end(JSON.stringify({ ok: true, removed: await removeReply(b.id, b.rid) }));
    }
    return res.status(400).end(JSON.stringify({ error: 'action' }));
  } catch (e) {
    console.error(e);
    return res.status(500).end(JSON.stringify({ error: '잠시 후 다시 시도해 주세요.' }));
  }
};
