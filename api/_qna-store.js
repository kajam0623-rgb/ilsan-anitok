// Q&A 게시판 저장소 (2026-12-02). Vercel Blob 에 글 하나를 폴더 하나로 둔다.
//   qna/<글id>/post.json      질문(한 번 쓰면 바꾸지 않는다)
//   qna/<글id>/r-<답id>.json  학원 답변(여러 개 가능)
// 파일을 덮어쓰지 않으므로 CDN 캐시에 옛 내용이 남을 일이 없다. 목록은 매번 list()로
// 새로 읽는다. 글을 지우면 그 폴더의 파일을 전부 지운다.
const { put, list, del } = require('@vercel/blob');

const PREFIX = 'qna/';
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// 공개 게시판이라 휴대폰 · 일반 전화번호는 가린다.
const maskPhone = (s) =>
  s.replace(/(0\d{1,2})[-.\s]?(\d{3,4})[-.\s]?(\d{4})/g, (m, a) => a + '-****-****');

const clean = (s, max) =>
  String(s == null ? '' : s)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);

async function readAll() {
  const blobs = [];
  let cursor;
  do {
    const r = await list({ prefix: PREFIX, limit: 1000, cursor });
    blobs.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);

  const byId = new Map();
  await Promise.all(
    blobs.map(async (b) => {
      const m = b.pathname.match(/^qna\/([a-z0-9]+)\/(post|r-([a-z0-9]+))\.json$/);
      if (!m) return;
      const res = await fetch(b.url, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const g = byId.get(m[1]) || { id: m[1], post: null, replies: [] };
      if (m[2] === 'post') g.post = data;
      else g.replies.push({ id: m[3], body: data.body, at: data.at });
      byId.set(m[1], g);
    })
  );
  return [...byId.values()]
    .filter((g) => g.post)
    .map((g) => ({
      id: g.id,
      name: g.post.name,
      body: g.post.body,
      at: g.post.at,
      replies: g.replies.sort((a, b) => (a.at < b.at ? -1 : 1)),
    }))
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 200);
}

const writeJson = (pathname, obj) =>
  put(pathname, JSON.stringify(obj), {
    access: 'public',
    contentType: 'application/json; charset=utf-8',
    addRandomSuffix: false,
    cacheControlMaxAge: 60,
  });

async function addPost(name, body) {
  const id = newId();
  const post = { name, body, at: new Date().toISOString() };
  await writeJson(`${PREFIX}${id}/post.json`, post);
  return { id, ...post, replies: [] };
}

async function addReply(id, body) {
  const rid = newId();
  const reply = { body, at: new Date().toISOString() };
  await writeJson(`${PREFIX}${id}/r-${rid}.json`, reply);
  return { id: rid, ...reply };
}

async function removePost(id) {
  const r = await list({ prefix: `${PREFIX}${id}/`, limit: 1000 });
  if (r.blobs.length) await del(r.blobs.map((b) => b.url));
  return r.blobs.length;
}

async function removeReply(id, rid) {
  const r = await list({ prefix: `${PREFIX}${id}/r-${rid}.json`, limit: 10 });
  if (r.blobs.length) await del(r.blobs.map((b) => b.url));
  return r.blobs.length;
}

const readBody = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
};

module.exports = { readAll, addPost, addReply, removePost, removeReply, maskPhone, clean, readBody };
