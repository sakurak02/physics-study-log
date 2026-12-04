// Presentation-only entrance. Study records, curriculum and completion data are built separately.
export function physicsLanding() {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>いちから物理｜64歳からの挑戦と学習記録</title>
<meta name="description" content="物理、どこまでわかるか。64歳からの挑戦と学習記録。">
<link rel="icon" href="./assets/cloud.svg" type="image/svg+xml">
<link rel="canonical" href="https://sakurak02.github.io/physics-study-log/">
<meta property="og:title" content="いちから物理">
<meta property="og:description" content="物理、どこまでわかるか。64歳からの挑戦と学習記録">
<meta property="og:image" content="https://sakurak02.github.io/physics-study-log/assets/physics-banner.png">
<meta name="twitter:card" content="summary_large_image">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JQXS3747F9"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-JQXS3747F9');</script>
<link rel="stylesheet" href="./assets/landing.css">
</head>
<body>
<a class="skip-link" href="#main">本文へ移動</a>
<header class="hero">
<h1 class="visually-hidden">いちから物理</h1>
<img class="physics-banner" src="./assets/physics-banner.png" width="1672" height="941" alt="物理、どこまでわかるか。64歳からの挑戦と学習記録">
</header>
<main class="home-main" id="main">
<nav class="entrances" aria-label="物理の学習記録とショップ">
<a class="entrance" href="./study-log.html">
<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12c-5-4-12-5-20-3v29c8-2 15-1 20 3 5-4 12-5 20-3V9c-8-2-15-1-20 3v29"/><path d="M10 16c3-.4 6 0 8 1m-8 6c3-.4 6 0 8 1m12-7c2-1 5-1.4 8-1m-8 8c2-1 5-1.4 8-1"/></svg>
<h2>学習記録</h2>
</a>
<div class="entrance entrance--pending" aria-disabled="true">
<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l3 27H6z"/><path d="M17 19V11a7 7 0 0 1 14 0v8"/></svg>
<h2>Shop</h2><p>準備中</p>
</div>
</nav>
</main>
<footer class="footer">sakurak02<span aria-hidden="true">｜</span><a class="brand" href="https://sakurak02.github.io/some-clouds/">some clouds</a></footer>
<script>
// Old links to the study-log sections continue to reach the same content.
if (location.hash && location.hash !== '#main') location.replace('./study-log.html' + location.hash);
</script>
</body>
</html>`;
}
