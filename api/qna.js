// GET  /api/qna  → 글 목록(답변 포함)
// POST /api/qna  → 새 질문 { name, body, hp(빈칸이어야 함), t(폼을 연 시각 ms) }
const { readAll, addPost, maskPhone, clean, readBody } = require('./_qna-store');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).end(JSON.stringify({ posts: await readAll() }));
    }
    if (req.method === 'POST') {
      const b = await readBody(req);
      // 스팸 막기: 사람 눈에 안 보이는 칸(hp)에 글자가 있거나, 폼을 연 지 3초도 안 됐으면 버린다.
      if (b.hp || !b.t || Date.now() - Number(b.t) < 3000) {
        return res.status(200).end(JSON.stringify({ ok: true, ignored: true }));
      }
      const name = clean(b.name, 20);
      const body = maskPhone(clean(b.body, 2000));
      if (!name) return res.status(400).end(JSON.stringify({ error: '이름을 적어 주세요.' }));
      if (body.length < 5) return res.status(400).end(JSON.stringify({ error: '내용을 5자 이상 적어 주세요.' }));
      const urls = (body.match(/https?:\/\//g) || []).length;
      if (urls > 2) return res.status(400).end(JSON.stringify({ error: '링크는 2개까지만 적을 수 있습니다.' }));
      const post = await addPost(maskPhone(name), body);
      return res.status(200).end(JSON.stringify({ ok: true, post }));
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end(JSON.stringify({ error: 'method' }));
  } catch (e) {
    console.error(e);
    return res.status(500).end(JSON.stringify({ error: '잠시 후 다시 시도해 주세요.' }));
  }
};
