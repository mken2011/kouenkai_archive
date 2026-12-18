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
  @keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fade{from{opacity:0}to{opacity:1}}
  @keyframes lineGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .card{width:100%;max-width:440px;text-align:center;padding:48px 36px 40px;background:rgba(23,35,56,.72);border:1px solid rgba(224,201,155,.28);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.45);backdrop-filter:blur(6px);animation:rise .9s cubic-bezier(.22,.61,.36,1) both;transition:border-color .4s ease,box-shadow .4s ease}
  .card:hover{border-color:rgba(224,201,155,.45);box-shadow:0 28px 70px rgba(0,0,0,.55)}
  .label{color:#e0c99b;font-size:12px;letter-spacing:.35em;margin:0 0 16px;animation:fade 1.2s ease .15s both}
  h1{font-family:Georgia,"Yu Mincho","Hiragino Mincho ProN",serif;font-size:27px;font-weight:500;letter-spacing:.06em;line-height:1.55;margin:0 0 10px;animation:fade 1.2s ease .3s both}
  .sub{color:#b7c1cf;font-size:14px;margin:0 0 30px;animation:fade 1.2s ease .45s both}
  .rule{width:44px;height:1px;background:#e0c99b;margin:0 auto 30px;opacity:.8;transform-origin:center;animation:lineGrow 1s ease .55s both}
  form{animation:fade 1.2s ease .65s both}
  input{width:100%;padding:15px;font-size:22px;letter-spacing:.45em;text-align:center;border-radius:10px;border:1px solid #354358;background:rgba(14,24,39,.85);color:#f7f7f5;margin-bottom:14px;outline:none;transition:border-color .3s ease,box-shadow .3s ease,background .3s ease}
  input::placeholder{letter-spacing:.15em;font-size:15px;color:#8b98ab}
  input:hover{border-color:#4a5d7a}
  input:focus{border-color:#e0c99b;box-shadow:0 0 0 3px rgba(224,201,155,.18);background:rgba(14,24,39,1)}
  .main-btn{position:relative;overflow:hidden;width:100%;padding:15px;font-size:16px;font-weight:600;letter-spacing:.08em;border:0;border-radius:10px;background:linear-gradient(180deg,#ecd9ae,#e0c99b);color:#101b2b;cursor:pointer;min-height:54px;transition:transform .25s ease,box-shadow .25s ease,filter .25s ease}
  .main-btn::after{content:"";position:absolute;top:0;left:-80%;width:50%;height:100%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);transition:left .6s ease}
  .main-btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(224,201,155,.28);filter:brightness(1.04)}
  .main-btn:hover::after{left:130%}
  .main-btn:active{transform:translateY(0);box-shadow:none}
  .error{color:#f0a8a8;font-size:14px;margin:0 0 14px}
  .divider{display:flex;align-items:center;gap:14px;color:#8b98ab;font-size:12px;letter-spacing:.2em;margin:34px 0 22px;animation:fade 1.2s ease .8s both}
  .divider::before,.divider::after{content:"";flex:1;height:1px;background:#354358}
  .guide{color:#b7c1cf;font-size:14px;margin:0 0 12px;animation:fade 1.2s ease .9s both}
  .sub-btn{display:block;width:100%;padding:14px;font-size:15px;font-weight:600;letter-spacing:.05em;border:1px solid rgba(224,201,155,.55);border-radius:10px;color:#e0c99b;text-decoration:none;margin-bottom:14px;transition:background .3s ease,color .3s ease,transform .25s ease,border-color .3s ease;animation:fade 1.2s ease 1s both}
  .sub-btn:hover{background:#e0c99b;color:#101b2b;transform:translateY(-2px)}
  .sub-btn:active{transform:translateY(0)}
  .after-buy{color:#b7c1cf;font-size:13px;margin:0 0 22px;animation:fade 1.2s ease 1.1s both}
  .after-buy a{color:#e0c99b;text-decoration:none;border-bottom:1px solid rgba(224,201,155,.4);transition:color .3s ease,border-color .3s ease}
  .after-buy a:hover{color:#f3e3bd;border-color:#f3e3bd}
  .contact{color:#8b98ab;font-size:13px;margin:0;animation:fade 1.2s ease 1.2s both}
  .contact a{color:#b7c1cf;text-decoration:none;border-bottom:1px solid rgba(183,193,207,.35);transition:color .3s ease,border-color .3s ease}
  .contact a:hover{color:#ffffff;border-color:#ffffff}
  @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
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
    <p class="after-buy">ご購入後は、視聴用パスワードをお伝えしますので、<br><a href="mailto:choko.ken0611@gmail.com?subject=%E3%82%A2%E3%83%BC%E3%82%AB%E3%82%A4%E3%83%96%E3%82%92%E8%B3%BC%E5%85%A5%E3%81%97%E3%81%BE%E3%81%97%E3%81%9F">必ずご連絡ください</a></p>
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
