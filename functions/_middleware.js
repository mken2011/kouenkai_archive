// Passcode gate for kouenkai-archive.
// The passcode lives only in the PASSCODE environment variable (secret) on Cloudflare Pages.

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function loginPage(error) {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<title>講演会アーカイブ</title>
<style>
  body{margin:0;background:#0e1827;color:#f7f7f5;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Kaku Gothic ProN","Noto Sans JP",Meiryo,sans-serif;line-height:1.8;display:flex;min-height:100svh;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}
  .card{width:100%;max-width:380px;background:#172338;border:1px solid #354358;border-radius:12px;padding:36px 28px;text-align:center}
  h1{font-family:Georgia,"Yu Mincho","Hiragino Mincho ProN",serif;font-size:22px;font-weight:500;letter-spacing:.05em;margin:0 0 8px}
  p{color:#b7c1cf;font-size:14px;margin:0 0 24px}
  input{width:100%;box-sizing:border-box;padding:14px;font-size:20px;letter-spacing:.3em;text-align:center;border-radius:8px;border:1px solid #354358;background:#0e1827;color:#f7f7f5;margin-bottom:14px}
  button{width:100%;padding:14px;font-size:16px;font-weight:600;border:0;border-radius:8px;background:#e0c99b;color:#101b2b;cursor:pointer;min-height:52px}
  .error{color:#f0a8a8;font-size:14px;margin:0 0 14px}
</style>
</head>
<body>
  <form class="card" method="POST" action="/__login">
    <h1>講演会アーカイブ</h1>
    <p>ご案内した番号を入力してください</p>
    ${error ? '<p class="error">番号が違います。もう一度お試しください。</p>' : ""}
    <input type="password" name="passcode" inputmode="numeric" autocomplete="off" autofocus required>
    <button type="submit">動画を見る</button>
  </form>
</body>
</html>`;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const passcode = env.PASSCODE || "";
  const expectedCookie = await sha256Hex(passcode + ":kouenkai-archive");

  if (url.pathname === "/__login" && request.method === "POST") {
    const form = await request.formData();
    const input = String(form.get("passcode") || "").trim();
    if (passcode && input === passcode) {
      return new Response(null, {
        status: 303,
        headers: {
          Location: "/",
          "Set-Cookie": `kouenkai_auth=${expectedCookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`,
        },
      });
    }
    return new Response(loginPage(true), {
      status: 401,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const cookie = request.headers.get("Cookie") || "";
  const authed = cookie.split(";").some((part) => part.trim() === `kouenkai_auth=${expectedCookie}`);
  if (!authed) {
    return new Response(loginPage(false), {
      status: 401,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  return next();
}
