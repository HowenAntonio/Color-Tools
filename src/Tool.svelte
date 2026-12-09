<script>
  import { parseColor, toHex, formats, contrast, mix, rotate } from './color.js';
  import { copyText } from './copy.js';
  import Theme from './Theme.svelte';

  let tab = $state('convert');
  let text = $state('#2563eb');
  let color = $state(parseColor('#2563eb'));
  let copied = $state('');
  let eyedropper = $state(typeof window !== 'undefined' && 'EyeDropper' in window);

  // Nama warna CSS (mis. "tomato") diparse oleh browser lewat canvas
  function parseAny(s) {
    const c = parseColor(s);
    if (c) return c;
    if (!/^[a-z]+$/i.test(s.trim())) return null;
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.fillStyle = '#010203';
    ctx.fillStyle = s.trim();
    const v = ctx.fillStyle;
    if (v === '#010203' && s.trim().toLowerCase() !== '#010203') {
      ctx.fillStyle = '#040506';
      ctx.fillStyle = s.trim();
      if (ctx.fillStyle === '#040506') return null;
    }
    return parseColor(v);
  }

  function onText() {
    const c = parseAny(text);
    if (c) color = c;
  }
  function onPicker(e) {
    color = { ...parseColor(e.currentTarget.value), a: color.a };
    text = toHex(color);
  }
  function setColor(c) {
    color = c;
    text = toHex(c);
  }
  const valid = $derived(!!parseAny(text));

  async function pick() {
    try {
      const r = await new window.EyeDropper().open();
      setColor(parseColor(r.sRGBHex));
    } catch {}
  }

  async function copy(key, v) {
    if (await copyText(v)) {
      copied = key;
      setTimeout(() => (copied = ''), 1200);
    }
  }

  const solid = $derived({ ...color, a: 1 });
  const list = $derived(formats(color));

  // Kontras
  let fgText = $state('#1f2328');
  let bgText = $state('#ffffff');
  const fg = $derived(parseAny(fgText));
  const bgc = $derived(parseAny(bgText));
  const ratio = $derived(fg && bgc ? contrast(fg, bgc) : null);

  // Palet
  const WHITE = { r: 255, g: 255, b: 255, a: 1 }, BLACK = { r: 0, g: 0, b: 0, a: 1 };
  const scale = $derived(Array.from({ length: 11 }, (_, i) => (i < 5 ? mix(solid, WHITE, (5 - i) / 6) : i === 5 ? solid : mix(solid, BLACK, (i - 5) / 6))));
  const harmonies = $derived([
    ['Komplementer', [0, 180]],
    ['Analog', [-30, 0, 30]],
    ['Triadik', [0, 120, 240]],
    ['Tetradik', [0, 90, 180, 270]],
  ].map(([name, degs]) => [name, degs.map((d) => rotate(solid, d))]));
</script>

<div class="tabs">
  {#each [['convert', 'Konversi'], ['contrast', 'Kontras'], ['palette', 'Palet'], ['theme', 'Tema Halaman']] as [id, name]}
    <button class:on={tab === id} onclick={() => (tab = id)}>{name}</button>
  {/each}
</div>

{#if tab === 'convert'}
  <div class="top">
    <div class="swatch" style="background: {toHex(color)}"></div>
    <div class="inputs">
      <input class="txt" class:bad={!valid} bind:value={text} oninput={onText} spellcheck="false" placeholder="#2563eb, rgb(37 99 235), hsl(221 83% 53%), tomato" />
      <div class="row">
        <input type="color" value={toHex(solid)} oninput={onPicker} aria-label="pilih warna" />
        {#if eyedropper}<button onclick={pick}>Eyedropper</button>{/if}
      </div>
    </div>
  </div>
  <table>
    <tbody>
      {#each list as [name, v]}
        <tr>
          <th>{name}</th>
          <td class="mono">{v}</td>
          <td><button onclick={() => copy(name, v)}>{copied === name ? '✓' : 'Copy'}</button></td>
        </tr>
      {/each}
    </tbody>
  </table>
{:else if tab === 'contrast'}
  <div class="pair">
    <label>Warna teks <input type="color" value={fg ? toHex({ ...fg, a: 1 }) : '#000000'} oninput={(e) => (fgText = e.currentTarget.value)} /> <input class="txt s" bind:value={fgText} spellcheck="false" /></label>
    <label>Latar <input type="color" value={bgc ? toHex({ ...bgc, a: 1 }) : '#ffffff'} oninput={(e) => (bgText = e.currentTarget.value)} /> <input class="txt s" bind:value={bgText} spellcheck="false" /></label>
    <button onclick={() => ([fgText, bgText] = [bgText, fgText])}>Tukar</button>
  </div>
  {#if ratio}
    <div class="preview" style="color: {toHex(fg)}; background: {toHex(bgc)}">
      <div class="big">Aa Teks contoh</div>
      <div>Teks biasa: The quick brown fox jumps over the lazy dog.</div>
    </div>
    <p class="ratio">{ratio.toFixed(2)} : 1</p>
    <table class="grid">
      <thead><tr><th></th><th>AA</th><th>AAA</th></tr></thead>
      <tbody>
        <tr><th>Teks normal</th><td class:ok={ratio >= 4.5} class:no={ratio < 4.5}>{ratio >= 4.5 ? 'Lulus' : 'Gagal'} (4.5)</td><td class:ok={ratio >= 7} class:no={ratio < 7}>{ratio >= 7 ? 'Lulus' : 'Gagal'} (7)</td></tr>
        <tr><th>Teks besar</th><td class:ok={ratio >= 3} class:no={ratio < 3}>{ratio >= 3 ? 'Lulus' : 'Gagal'} (3)</td><td class:ok={ratio >= 4.5} class:no={ratio < 4.5}>{ratio >= 4.5 ? 'Lulus' : 'Gagal'} (4.5)</td></tr>
        <tr><th>Komponen UI</th><td class:ok={ratio >= 3} class:no={ratio < 3}>{ratio >= 3 ? 'Lulus' : 'Gagal'} (3)</td><td>—</td></tr>
      </tbody>
    </table>
    <p class="muted">Teks besar: ≥ 24px, atau ≥ 18.66px tebal.</p>
  {:else}
    <p class="error">Warna tidak valid.</p>
  {/if}
{:else if tab === 'theme'}
  <Theme {color} onpick={setColor} />
{:else}
  <div class="row">
    <input type="color" value={toHex(solid)} oninput={onPicker} aria-label="warna dasar" />
    <input class="txt s" class:bad={!valid} bind:value={text} oninput={onText} spellcheck="false" />
  </div>
  <h3>Gradasi</h3>
  <div class="strip">
    {#each scale as c}
      <button class="chip" style="background: {toHex(c)}" title={toHex(c).toUpperCase()} onclick={() => copy(toHex(c), toHex(c).toUpperCase())}>
        <span style="color: {contrast(c, { r: 255, g: 255, b: 255, a: 1 }) > contrast(c, { r: 0, g: 0, b: 0, a: 1 }) ? '#fff' : '#000'}">{copied === toHex(c) ? '✓' : toHex(c).slice(1).toUpperCase()}</span>
      </button>
    {/each}
  </div>
  {#each harmonies as [name, cols]}
    <h3>{name}</h3>
    <div class="strip">
      {#each cols as c}
        <button class="chip big" style="background: {toHex(c)}" onclick={() => copy(name + toHex(c), toHex(c).toUpperCase())}>
          <span style="color: {contrast(c, { r: 255, g: 255, b: 255, a: 1 }) > contrast(c, { r: 0, g: 0, b: 0, a: 1 }) ? '#fff' : '#000'}">{copied === name + toHex(c) ? '✓' : toHex(c).toUpperCase()}</span>
        </button>
      {/each}
    </div>
  {/each}
  <p class="muted">Klik warna untuk menyalin HEX.</p>
{/if}

<style>
  .tabs { display: flex; gap: 8px; margin-bottom: 16px; }
  .tabs button.on { background: var(--accent); border-color: var(--accent); color: #fff; }
  .top { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 16px; }
  .swatch { width: 140px; height: 110px; border-radius: 8px; border: 1px solid var(--border); flex: none; }
  .inputs { flex: 1; min-width: 260px; display: grid; gap: 10px; align-content: start; }
  .row { display: flex; gap: 10px; align-items: center; }
  .txt { font: 16px ui-monospace, Consolas, monospace; color: var(--fg); background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 8px 12px; width: 100%; }
  .txt.s { width: 160px; }
  .txt.bad { border-color: var(--c-error); }
  input[type='color'] { width: 44px; height: 36px; padding: 0; border: 1px solid var(--border); border-radius: 6px; background: none; cursor: pointer; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { padding: 6px 12px; border: 1px solid var(--border); text-align: left; }
  th { color: var(--c-key); width: 110px; }
  .mono { font-family: ui-monospace, Consolas, monospace; }
  .pair { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; margin-bottom: 16px; }
  .pair label { display: flex; gap: 8px; align-items: center; }
  .preview { padding: 20px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 12px; }
  .big { font-size: 28px; font-weight: 700; margin-bottom: 6px; }
  .ratio { font-size: 32px; font-weight: 700; margin: 8px 0; }
  .grid td.ok { color: var(--c-string); font-weight: 600; }
  .grid td.no { color: var(--c-error); font-weight: 600; }
  .grid thead th { background: var(--surface); width: auto; }
  .muted { color: var(--muted); font-size: 13px; }
  .error { color: var(--c-error); }
  h3 { margin: 18px 0 8px; }
  .strip { display: flex; border-radius: 8px; overflow: hidden; border: 1px solid var(--border); }
  .chip { flex: 1; border: 0; border-radius: 0; height: 56px; padding: 0 4px; font: 11px ui-monospace, Consolas, monospace; cursor: pointer; }
  .chip.big { height: 72px; font-size: 13px; }
</style>
