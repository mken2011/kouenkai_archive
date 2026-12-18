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
<title>講演会アーカイブ | 自分の人生の決定権を、自分に取り戻す</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:28px 20px;color:#f7f7f5;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Kaku Gothic ProN","Noto Sans JP",Meiryo,sans-serif;line-height:1.8;background:radial-gradient(1200px 600px at 50% -10%,#22365a 0%,#0e1827 55%)}
  .card{width:100%;max-width:440px;text-align:center;padding:48px 36px 40px;background:rgba(23,35,56,.72);border:1px solid rgba(224,201,155,.28);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.45);backdrop-filter:blur(6px)}
  .label{color:#e0c99b;font-size:12px;letter-spacing:.35em;margin:0 0 16px}
  h1{font-family:Georgia,"Yu Mincho","Hiragino Mincho ProN",serif;font-size:27px;font-weight:500;letter-spacing:.06em;line-height:1.55;margin:0 0 10px}
  .sub{color:#b7c1cf;font-size:14px;margin:0 0 30px}
  .rule{width:44px;height:1px;background:#e0c99b;margin:0 auto 30px;opacity:.8}
  input{width:100%;padding:15px;font-size:22px;letter-spacing:.45em;text-align:center;border-radius:10px;border:1px solid #354358;background:rgba(14,24,39,.85);color:#f7f7f5;margin-bottom:14px;outline:none}
  input:focus{border-color:#e0c99b}
  .main-btn{width:100%;padding:15px;font-size:16px;font-weight:600;letter-spacing:.08em;border:0;border-radius:10px;background:linear-gradient(180deg,#ecd9ae,#e0c99b);color:#101b2b;cursor:pointer;min-height:54px}
  .main-btn:hover{filter:brightness(1.05)}
  .error{color:#f0a8a8;font-size:14px;margin:0 0 14px}
  .divider{display:flex;align-items:center;gap:14px;color:#8b98ab;font-size:12px;letter-spacing:.2em;margin:34px 0 22px}
  .divider::before,.divider::after{content:"";flex:1;height:1px;background:#354358}
  .guide{color:#b7c1cf;font-size:14px;margin:0 0 12px}
  .sub-btn{display:block;width:100%;padding:14px;font-size:15px;font-weight:600;letter-spacing:.05em;border:1px solid rgba(224,201,155,.55);border-radius:10px;color:#e0c99b;text-decoration:none;margin-bottom:22px}
  .sub-btn:hover{background:rgba(224,201,155,.1)}
  .contact{color:#8b98ab;font-size:13px;margin:0}
  .contact a{color:#b7c1cf}
</style>
</head>
<body>
  <main class="card">
    <p class="label">講演会アーカイブ</p>
    <h1>自分の人生の決定権を、<br>自分に取り戻す</h1>
    <p class="sub">ご購入者さま専用の視聴ページです</p>
    <div class="rule"></div>
    <form method="POST" action="/__login">
      ${error ? '<p class="error">パスワードが違います。もう一度お試しください。</p>' : ""}
      <input type="password" name="passcode" inputmode="numeric" autocomplete="off" placeholder="パスワード" autofocus required>
      <button class="main-btn" type="submit">動画を見る</button>
    </form>
    <div class="divider">まだ購入していない方へ</div>
    <p class="guide">アーカイブを購入していない方は、こちらからご購入いただけます。</p>
    <a class="sub-btn" href="https://donate.stripe.com/dRm00k74l6Fpegi1OR1wY04">アーカイブの購入はこちら</a>
    <p class="contact">応援チケットをご購入済みで、アーカイブ視聴をご希望の方は<br><a href="mailto:choko.ken0611@gmail.com?subject=%E3%82%A2%E3%83%BC%E3%82%AB%E3%82%A4%E3%83%96%E8%A6%96%E8%81%B4%E3%81%AE%E3%81%94%E5%B8%8C%E6%9C%9B">こちらからご連絡ください</a></p>
  </main>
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
