<script>
  import { toHex, parseColor } from './color.js';
  import { generate, exportTheme, SECTIONS, TONES, HARMONIES } from './theme.js';
  import { copyText } from './copy.js';

  let { color, onpick } = $props();

  let section = $state('hero');
  let tone = $state('bold');
  let harmony = $state('analog');
  let seed = $state(0);
  let fmt = $state('css');
  let copied = $state('');

  const t = $derived(generate({ ...color, a: 1 }, { section, tone, harmony, seed }));
  const code = $derived(exportTheme(t.roles, fmt));
  const hex = (c) => toHex(c).toUpperCase();

  function pickSection(id) {
    section = id;
    tone = SECTIONS.find((s) => s.id === id).tone;
    seed = 0;
  }
  function randomBase() {
    const h = Math.floor(Math.random() * 360), s = 55 + Math.random() * 30, l = 45 + Math.random() * 8;
    const c = `hsl(${h}, ${s.toFixed(0)}%, ${l.toFixed(0)}%)`;
    onpick(parseColor(c));
    seed = 0;
  }
  async function copy(key, v) {
    if (await copyText(v)) {
      copied = key;
      setTimeout(() => (copied = ''), 1200);
    }
  }
  const on = (c) => (c.r * 0.299 + c.g * 0.587 + c.b * 0.114 > 150 ? '#000' : '#fff');
</script>

<div class="ctl">
  <label>Warna brand
    <span class="row"><input type="color" value={toHex({ ...color, a: 1 })} oninput={(e) => onpick(parseColor(e.currentTarget.value))} />
      <button onclick={randomBase}>Acak</button></span>
  </label>
  <label>Harmoni
    <select bind:value={harmony}>{#each HARMONIES as [id, n]}<option value={id}>{n}</option>{/each}</select>
  </label>
  <label>Tone
    <select bind:value={tone} disabled={section === 'cta'}>{#each TONES as [id, n]}<option value={id}>{n}</option>{/each}</select>
  </label>
  <button onclick={() => seed++}>Variasi lain</button>
</div>

<div class="secs">
  {#each SECTIONS as s}
    <button class:on={section === s.id} onclick={() => pickSection(s.id)}>{s.name}</button>
  {/each}
</div>

<div class="preview" style="background: {t.gradient}; color: {hex(t.c.text)}; border-color: {hex(t.c.border)}">
  {#if section === 'footer'}
    <div class="cols">
      <div><strong style="color: {hex(t.c.text)}">Nama Brand</strong><p style="color: {hex(t.c.muted)}">Deskripsi singkat tentang brand atau portofolio kamu.</p></div>
      <div><p style="color: {hex(t.c.accent)}">Navigasi</p><p style="color: {hex(t.c.muted)}">Beranda · Tentang · Kontak</p></div>
      <div><p style="color: {hex(t.c.secondary)}">Sosial</p><p style="color: {hex(t.c.muted)}">GitHub · LinkedIn</p></div>
    </div>
  {:else if section === 'about'}
    <div class="about">
      <div class="avatar" style="background: {hex(t.c.primary)}; color: {hex(t.c.onPrimary)}">HA</div>
      <div>
        <span class="tag" style="color: {hex(t.c.accent)}">Tentang saya</span>
        <h2 style="color: {hex(t.c.text)}">Halo, saya developer web.</h2>
        <p style="color: {hex(t.c.muted)}">Saya membangun aplikasi web yang cepat, rapi, dan mudah dipakai.</p>
        <div class="chips"><span style="background: {hex(t.c.surface)}; border-color: {hex(t.c.border)}; color: {hex(t.c.secondary)}">Svelte</span><span style="background: {hex(t.c.surface)}; border-color: {hex(t.c.border)}; color: {hex(t.c.secondary)}">Node.js</span><span style="background: {hex(t.c.surface)}; border-color: {hex(t.c.border)}; color: {hex(t.c.secondary)}">UI/UX</span></div>
      </div>
    </div>
  {:else if section === 'features'}
    <h2 style="color: {hex(t.c.text)}">Layanan yang saya tawarkan</h2>
    <div class="cards">
      {#each ['Desain', 'Frontend', 'Backend'] as n, i}
        <div class="card" style="background: {hex(t.c.surface)}; border-color: {hex(t.c.border)}">
          <b style="color: {hex([t.c.primary, t.c.secondary, t.c.accent][i])}">{n}</b>
          <p style="color: {hex(t.c.muted)}">Deskripsi singkat layanan.</p>
        </div>
      {/each}
    </div>
  {:else}
    <span class="tag" style="color: {hex(t.c.accent)}">{section === 'cta' ? 'Siap mulai?' : 'Selamat datang'}</span>
    <h2 style="color: {hex(t.c.text)}">{section === 'cta' ? 'Mari kerja sama hari ini' : 'Bangun sesuatu yang berarti'}</h2>
    <p style="color: {hex(t.c.muted)}">Teks pendukung yang menjelaskan nilai utama produk atau portofolio kamu.</p>
    <div class="btns">
      <span class="btn" style="background: {hex(t.btn)}; color: {hex(t.onBtn)}">Mulai sekarang</span>
      <span class="btn out" style="border-color: {hex(t.c.secondary)}; color: {hex(t.c.secondary)}">Pelajari</span>
    </div>
  {/if}
</div>

<h3>Warna</h3>
<div class="roles">
  {#each t.roles as [k, name, c]}
    <button class="role" onclick={() => copy(k, hex(c))} title="Klik untuk menyalin">
      <span class="sw" style="background: {toHex(c)}; color: {on(c)}">{copied === k ? '✓' : ''}</span>
      <span class="nm">{name}</span>
      <span class="hx">{hex(c)}</span>
    </button>
  {/each}
</div>

<h3>Kontras</h3>
<div class="checks">
  {#each t.checks as [n, v, min]}
    <span class="chk" class:ok={v >= min} class:no={v < min}>{n}: {v.toFixed(1)}:1 {v >= min ? '✓' : '✗'}</span>
  {/each}
</div>

<h3>Export</h3>
<div class="ctl">
  {#each [['css', 'CSS variables'], ['tailwind', 'Tailwind'], ['json', 'JSON']] as [id, n]}
    <button class:on={fmt === id} onclick={() => (fmt = id)}>{n}</button>
  {/each}
  <button onclick={() => copy('code', code)}>{copied === 'code' ? 'Tersalin ✓' : 'Copy'}</button>
</div>
<textarea readonly value={code} spellcheck="false" style="min-height: 120px"></textarea>

<style>
  .ctl { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; margin-bottom: 12px; }
  .ctl label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--muted); }
  .row { display: flex; gap: 8px; align-items: center; }
  .ctl button.on, .secs button.on { background: var(--accent); border-color: var(--accent); color: #fff; }
  .secs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  select { font: inherit; color: var(--fg); background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 6px 8px; }
  select:disabled, button:disabled { opacity: 0.5; }
  input[type='color'] { width: 44px; height: 34px; padding: 0; border: 1px solid var(--border); border-radius: 6px; background: none; cursor: pointer; }
  .preview { border: 1px solid; border-radius: 10px; padding: 32px 28px; margin-bottom: 8px; }
  .preview h2 { margin: 4px 0 8px; font-size: 28px; line-height: 1.2; }
  .preview p { margin: 0 0 12px; }
  .tag { font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  .btns { display: flex; gap: 10px; flex-wrap: wrap; }
  .btn { padding: 9px 18px; border-radius: 8px; font-weight: 600; border: 2px solid transparent; }
  .btn.out { background: transparent; }
  .about { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
  .avatar { width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; font-size: 28px; font-weight: 700; flex: none; }
  .chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .chips span { border: 1px solid; border-radius: 999px; padding: 2px 12px; font-size: 13px; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 12px; }
  .card { border: 1px solid; border-radius: 8px; padding: 14px; }
  .card p { margin: 4px 0 0; font-size: 13px; }
  .cols { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 20px; }
  h3 { margin: 18px 0 8px; }
  .roles { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
  .role { display: grid; grid-template-columns: 40px 1fr; grid-template-areas: 'sw nm' 'sw hx'; gap: 0 10px; text-align: left; align-items: center; padding: 6px; }
  .sw { grid-area: sw; width: 40px; height: 40px; border-radius: 6px; border: 1px solid var(--border); display: grid; place-items: center; font-weight: 700; }
  .nm { grid-area: nm; font-size: 13px; }
  .hx { grid-area: hx; font: 12px ui-monospace, Consolas, monospace; color: var(--muted); }
  .checks { display: flex; flex-wrap: wrap; gap: 8px; }
  .chk { font-size: 13px; padding: 3px 10px; border-radius: 999px; border: 1px solid var(--border); }
  .chk.ok { color: var(--c-string); }
  .chk.no { color: var(--c-error); }
  @media (max-width: 600px) { .cols { grid-template-columns: 1fr; } }
</style>
