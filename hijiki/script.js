// セリフ：ここを編集すると文章を変更できます。
const talks = {
  "intro": [
    "こんにちは！ぼくはひじきくん！",
    "ひじきといえば、煮物を思い浮かべるよね。",
    "どうしてぼくは煮物によく使われるのかな？\n一緒に見ていこう！"
  ],
  "sea": [
    "海にいる僕の姿見たことある？\n実はこんな感じなんだ！",
    "海岸近くの岩にくっついて成長するんだよ。",
    "ここで収穫・加工されてから、みんなのところに届くよ。\n次はどんな姿になるのかな？"
  ],
  "drying": [
    "みて！\nこーんなにスリムになったよ！",
    "乾燥させることで\n長い間保存できるようになるんだ。",
    "でも、このままでは食べにくいよね。\n食べるときには、水で戻してから使うんだよ！"
  ],
  "water": [
    "ふう〜！\n水を吸って、こんなにふっくらしたよ！",
    "乾燥していた僕たちは、水を吸うことでやわらかくなり、体積も大きくなるんだ。",
    "これで調理する準備ができたよ！\n次はいよいよ煮物を作ってみよう！"
  ],
  "cooking": [
    "まずはお鍋に、だしや調味料を入れるよ！",
    "次に、水で戻したぼくをお鍋に入れてね！",
    "にんじんを加えると、彩りもよくなるよ！",
    "大豆も加えて、味がしみ込むまで煮れば\nひじきの煮物の完成！"
  ],
  "summary": [
    "ぼくが乾燥されているのは、長い間保存できるようにするためなんだ。",
    "水で戻すとやわらかくなって、だしや調味料の味もなじみやすくなるんだよ！",
    "だからぼくは昔から煮物に親しまれてきたんだ！\nこれからひじきを食べるときには、思い出してね！"
  ]
};
const speechEmphasis = {
  intro: {
    0: 'こんにちは！ぼくはひじきくん！',
    2: 'どうしてぼくは煮物によく使われるのかな？'
  },
  drying: {
    0: 'こーんなにスリムになったよ！',
    1: '長い間保存できる'
  },
  water: { 0: 'こんなにふっくらしたよ！' },
  cooking: { 3: 'ひじきの煮物の完成！' },
  summary: { 2: 'だからぼくは昔から煮物に親しまれてきたんだ！' }
};

// ===== 共通処理 =====
const $ = id => document.getElementById(id);
const clamp = value => Math.max(0, Math.min(1, value));
const stageIndex = (p, n) => Math.min(n - 1, Math.floor(clamp(p) * n));
const speechState = new Map();
function alpha(element, value) {
  value = clamp(value);
  element.style.opacity = value;
  element.style.visibility = value === 0 ? 'hidden' : 'visible';
}
function speech(name, index) {
  const lines = talks[name];
  if (speechState.get(name) === index) return;
  const text = lines[index];
  const emphasis = speechEmphasis[name] && speechEmphasis[name][index];
  const textElement = $(name + '-text');
  if (!emphasis) {
    textElement.textContent = text;
  } else {
    const start = text.indexOf(emphasis);
    if (start < 0) throw new Error(`強調箇所がセリフに見つかりません: ${name}[${index}]`);
    const span = document.createElement('span');
    span.className = 'speech-emphasis';
    span.textContent = emphasis;
    textElement.replaceChildren(
      document.createTextNode(text.slice(0, start)),
      span,
      document.createTextNode(text.slice(start + emphasis.length))
    );
  }
  $(name + '-count').textContent = `${index + 1} / ${lines.length}`;
  speechState.set(name, index);
}
function guide(text, emphasize = false) {
  const element = $('water-guide');
  if (element.textContent !== text) element.textContent = text;
  element.classList.toggle('water-guide-instruction', emphasize);
}

// ===== Lottie：読み込み終了時も現在のスクロール位置を反映 =====
function loadLottie(id, path, loop = false) {
  const container = $(id);
  const fallback = container.querySelector('.lottie-fallback');
  const state = { animation: null, ready: false, failed: false, progress: 0, lastFrame: -1 };
  state.seek = p => {
    state.progress = clamp(p);
    if (!state.ready) return;
    const frame = Math.round(state.progress * Math.max(0, state.animation.totalFrames - 1));
    if (frame !== state.lastFrame) {
      state.animation.goToAndStop(frame, true);
      state.lastFrame = frame;
    }
  };
  if (!window.lottie) {
    state.failed = true;
    console.warn('Lottie が読み込めません。静止画を表示します:', path);
    return state;
  }
  try {
    state.animation = window.lottie.loadAnimation({
      container, renderer: 'svg', loop, autoplay: false, path,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
    });
    state.animation.addEventListener('DOMLoaded', () => {
      if (state.failed) return;
      state.ready = true;
      if (fallback) fallback.hidden = true;
      state.seek(state.progress);
    });
    state.animation.addEventListener('data_failed', () => {
      if (state.failed) return;
      state.failed = true;
      state.ready = false;
      state.animation.destroy();
      if (fallback) {
        if (!container.contains(fallback)) container.append(fallback);
        fallback.hidden = false;
      }
      console.warn('Lottie ファイルを読み込めません:', path);
    });
  } catch (error) {
    state.failed = true;
    console.warn(path, error);
  }
  return state;
}
function loadAutoplayLottie(id, path) {
  const container = $(id);
  const fallback = container.querySelector('.lottie-fallback');
  if (!window.lottie) {
    console.warn('Lottie が読み込めません。静止画を表示します:', path);
    return;
  }
  try {
    const animation = window.lottie.loadAnimation({
      container, renderer: 'svg', loop: false, autoplay: true, path,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
    });
    animation.addEventListener('DOMLoaded', () => {
      if (fallback) fallback.hidden = true;
    });
    animation.addEventListener('complete', () => {
      animation.goToAndStop(Math.max(0, animation.totalFrames - 1), true);
    });
    animation.addEventListener('data_failed', () => {
      animation.destroy();
      if (fallback) {
        if (!container.contains(fallback)) container.append(fallback);
        fallback.hidden = false;
      }
      console.warn('Lottie ファイルを読み込めません:', path);
    });
  } catch (error) { console.warn(path, error); }
}
loadAutoplayLottie('hero-animation', 'animations/nimono-op.json');
const introAnimation = loadLottie('intro-animation', 'animations/hiziki-kun.json');
const cookingAnimation = loadLottie('cooking-animation', 'animations/cooking.json');
const summaryAnimation = loadLottie('summary-animation', 'animations/nimono-yuge.json', true);
const endingAnimation = loadLottie('ending-animation', 'animations/hiziki-kun.json');

// ===== 01 ひじきくんの登場 =====
const introTrack = $('intro-scroll');
const introPanel = $('intro');
let introPhase = 'waiting';
let introScrollLocked = false;
let introLockY = 0;
let introLoadTimer = null;

function introStartY() {
  return window.scrollY + introTrack.getBoundingClientRect().top;
}
function clearIntroLoadTimer() {
  if (introLoadTimer !== null) {
    window.clearTimeout(introLoadTimer);
    introLoadTimer = null;
  }
}
function finishIntroPlayback() {
  if (introPhase !== 'playing') return;
  clearIntroLoadTimer();
  if (introAnimation.ready) introAnimation.seek(1);
  introPhase = 'dialogue';
  speech('intro', 0);
  alpha($('intro-speech'), 1);
  introScrollLocked = false;
}
function failIntroPlayback() {
  if (introPhase !== 'playing') return;
  clearIntroLoadTimer();
  if (!introAnimation.failed) {
    introAnimation.failed = true;
    introAnimation.ready = false;
    if (introAnimation.animation) {
      introAnimation.animation.destroy();
      introAnimation.animation = null;
    }
    const container = $('intro-animation');
    const fallback = container.querySelector('.lottie-fallback');
    if (fallback) {
      if (!container.contains(fallback)) container.append(fallback);
      fallback.hidden = false;
    }
    console.warn('ひじきくんのアニメーションを再生できません。静止画で続行します。');
  }
  finishIntroPlayback();
}
function playIntroAnimation() {
  if (introPhase !== 'playing') return;
  if (introAnimation.failed || !introAnimation.animation) {
    finishIntroPlayback();
    return;
  }
  if (!introAnimation.ready) return;
  clearIntroLoadTimer();
  try {
    introAnimation.animation.setSpeed(1.8);
    introAnimation.animation.play();
  } catch (error) {
    console.warn('ひじきくんのアニメーションを再生できません:', error);
    failIntroPlayback();
  }
}
function startIntroPlayback() {
  if (introPhase !== 'waiting') return;
  introPhase = 'playing';
  alpha($('intro-speech'), 0);
  introScrollLocked = true;
  introLockY = Math.round(introStartY());
  if (Math.abs(window.scrollY - introLockY) > 1) window.scrollTo(0, introLockY);
  if (introAnimation.failed || !introAnimation.animation) {
    finishIntroPlayback();
    return;
  }
  if (introAnimation.ready) {
    playIntroAnimation();
    return;
  }
  introLoadTimer = window.setTimeout(failIntroPlayback, 10000);
}
function resetIntro() {
  if (introPhase === 'playing') return;
  introPhase = 'waiting';
  clearIntroLoadTimer();
  introAnimation.seek(0);
  alpha($('intro-speech'), 0);
}
function protectIntroScroll() {
  if (introScrollLocked && Math.abs(window.scrollY - introLockY) > 1) {
    window.scrollTo(0, introLockY);
  }
}
if (introAnimation.animation) {
  introAnimation.animation.addEventListener('DOMLoaded', playIntroAnimation);
  introAnimation.animation.addEventListener('data_failed', failIntroPlayback);
  introAnimation.animation.addEventListener('complete', finishIntroPlayback);
}
let summaryActive = false;
function playSummaryAnimation() {
  if (!summaryActive || !summaryAnimation.ready || !summaryAnimation.animation) return;
  try {
    summaryAnimation.animation.play();
  } catch (error) {
    console.warn('まとめの煮物アニメーションを再生できません:', error);
  }
}
function setSummaryActive(active) {
  if (summaryActive === active) return;
  summaryActive = active;
  if (!summaryAnimation.ready || !summaryAnimation.animation) return;
  try {
    if (active) summaryAnimation.animation.play();
    else summaryAnimation.animation.pause();
  } catch (error) {
    console.warn('まとめの煮物アニメーションを切り替えられません:', error);
  }
}
if (summaryAnimation.animation) {
  summaryAnimation.animation.addEventListener('DOMLoaded', playSummaryAnimation);
}
function updateIntro(p) {
  if (introPhase === 'waiting') {
    introAnimation.seek(0);
    alpha($('intro-speech'), 0);
    if (window.scrollY >= Math.ceil(introStartY())) startIntroPlayback();
    return;
  }
  if (introPhase === 'playing') {
    alpha($('intro-speech'), 0);
    return;
  }
  alpha($('intro-speech'), 1);
  speech('intro', stageIndex(p, 3));
}

// ===== 02 海の中 =====
const seaZoom = 1.85;
function updateSea(p) {
  const zoom = clamp((p - .2) / .2);
  $('sea-image').style.transform = `scale(${1 + (seaZoom - 1) * zoom})`;
  const show = clamp((p - .4) / .08);
  alpha($('sea-character'), show);
  $('sea-character').style.transform = `translateY(${25 * (1 - show)}px)`;
  alpha($('sea-speech'), show);
  if (p >= .4) speech('sea', stageIndex((p - .4) / .6, 3));
}

// ===== 03 乾燥（SVG 3枚 → キャラクター変化 → セリフ） =====
function updateDrying(p) {
  const a = clamp(p * 6);
  const b = clamp(p * 6 - 1);
  const c = clamp(p * 6 - 2);
  alpha($('drying-stage-1'), 1 - a);
  alpha($('drying-stage-2'), a * (1 - b));
  alpha($('drying-stage-3'), b);
  alpha($('drying-character-normal'), 1 - c);
  alpha($('drying-character-dry'), c);
  alpha($('drying-speech'), p >= .5 ? 1 : 0);
  if (p >= .5) speech('drying', stageIndex((p - .5) * 2, 3));
}

// ===== 04 水戻し =====
const waterTrack = $('water-scroll');
const waterSection = $('water');
const waterCharacter = $('water-character');
const waterBowl = $('water-bowl');
let waterDropped = false;
let waterAdvanced = false;
let waterPointerId = null;
let waterStartX = 0, waterStartY = 0;
const waterGuideBefore = 'ひじきくんを水の中に入れてみよう！';
const waterGuideAfter = 'スクロールして、ひじきを水で戻そう！';

function clearDrag() {
  const id = waterPointerId;
  waterPointerId = null;
  waterCharacter.classList.remove('is-dragging');
  waterCharacter.style.transform = '';
  if (id !== null && waterCharacter.hasPointerCapture(id)) {
    waterCharacter.releasePointerCapture(id);
  }
}
function resetWater() {
  waterDropped = false;
  waterAdvanced = false;
  clearDrag();
  waterCharacter.disabled = false;
  alpha(waterCharacter, 1);
  updateWater(0);
}
function updateWater(p) {
  if (!waterDropped) {
    alpha($('water-stage-1'), 1);
    alpha($('water-stage-2'), 0);
    alpha($('water-stage-3'), 0);
    alpha($('water-speech'), 0);
    guide(waterGuideBefore, true);
    return;
  }
  const change = clamp(p * 4);
  alpha($('water-stage-1'), 0);
  alpha($('water-stage-2'), 1 - change);
  alpha($('water-stage-3'), change);
  alpha($('water-speech'), p >= .25 ? 1 : 0);
  const scrolling = p >= .25;
  guide(scrolling ? 'Scroll ↓' : waterGuideAfter, !scrolling);
  if (p >= .25) speech('water', stageIndex((p - .25) / .75, 3));
}
function dropIntoWater() {
  if (waterDropped) return;
  clearDrag();
  waterDropped = true;
  waterAdvanced = false;
  if (document.activeElement === waterCharacter) waterSection.focus({ preventScroll: true });
  waterCharacter.disabled = true;
  alpha(waterCharacter, 0);
  updateWater(0);
}
// 判定は object-fit: contain で実際に描かれる画像の範囲を使用。
// SVG 内部に余白がある場合は画像のアートボードまでが判定範囲。
function bowlBounds() {
  const rect = waterBowl.getBoundingClientRect();
  const image = $('water-stage-1');
  if (!image.naturalWidth || !image.naturalHeight) return rect;
  const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
  return { left: rect.left + (rect.width - width) / 2, right: rect.left + (rect.width + width) / 2,
    top: rect.top + (rect.height - height) / 2, bottom: rect.top + (rect.height + height) / 2 };
}
function isInsideBowl(x, y) {
  const r = bowlBounds();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}
waterCharacter.addEventListener('pointerdown', e => {
  if (waterDropped || waterPointerId !== null || e.button !== 0) return;
  e.preventDefault();
  waterPointerId = e.pointerId;
  waterStartX = e.clientX; waterStartY = e.clientY;
  waterCharacter.classList.add('is-dragging');
  waterCharacter.setPointerCapture(e.pointerId);
});
waterCharacter.addEventListener('pointermove', e => {
  if (e.pointerId !== waterPointerId) return;
  waterCharacter.style.transform = `translate(${e.clientX - waterStartX}px, ${e.clientY - waterStartY}px)`;
});
waterCharacter.addEventListener('pointerup', e => {
  if (e.pointerId !== waterPointerId) return;
  const success = isInsideBowl(e.clientX, e.clientY);
  clearDrag();
  if (success) dropIntoWater();
});
for (const eventName of ['pointercancel', 'lostpointercapture']) {
  waterCharacter.addEventListener(eventName, e => {
    if (e.pointerId === waterPointerId) clearDrag();
  });
}
waterCharacter.addEventListener('click', e => {
  if (e.detail === 0) dropIntoWater(); // キーボードでの操作のみ。マウスはドラッグ必須。
});
// 下方向へ進める限界は毎回実際の位置から計算する。
// 04を離れて戻ったときは、ドラッグ前までリセットする。
function waterStart() { return window.scrollY + waterTrack.getBoundingClientRect().top; }
function gateWater() {
  const start = waterStart();
  const y = window.scrollY;
  if (waterDropped) {
    if (y > start + 2) waterAdvanced = true;
    if (y < start - 2 || (waterAdvanced && y <= start + 1)) resetWater();
  }
  if (!waterDropped && y > start + 1) {
    window.scrollTo(0, Math.ceil(start));
  }
}
window.addEventListener('wheel', e => {
  if (introScrollLocked) {
    e.preventDefault();
    return;
  }
  if (!waterDropped && e.deltaY > 0 && window.scrollY >= waterStart() - 2) {
    e.preventDefault();
    window.scrollTo(0, Math.ceil(waterStart()));
  }
}, { passive: false });
window.addEventListener('touchmove', e => {
  if (introScrollLocked) e.preventDefault();
}, { passive: false });
window.addEventListener('keydown', e => {
  const target = e.target;
  if (target instanceof Element && target.closest('input, textarea, select, button, [contenteditable]')) return;
  if (introScrollLocked && (
    ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key) ||
    e.key === ' ' || e.code === 'Space'
  )) {
    e.preventDefault();
    return;
  }
  if (!waterDropped && window.scrollY >= waterStart() - 2 &&
      (['ArrowDown', 'PageDown', 'End'].includes(e.key) || (e.key === ' ' && !e.shiftKey))) {
    e.preventDefault();
    window.scrollTo(0, Math.ceil(waterStart()));
  }
});

// ===== 05 調理：4段階をLottieの時間に対応させる =====
const cookingTimes = [0, 1, 2, 3, 5];
function updateCooking(p) {
  const step = stageIndex(p, 4);
  const local = clamp(p * 4 - step);
  const t = cookingTimes[step] + (cookingTimes[step + 1] - cookingTimes[step]) * local;
  cookingAnimation.seek(t / cookingTimes[4]);
  speech('cooking', step);
}
// ===== 06 まとめ =====
function updateSummary(p) { speech('summary', stageIndex(p, 3)); }
function syncSummaryAnimation() {
  const y = window.scrollY;
  const start = y + $('summary-scroll').getBoundingClientRect().top;
  const distance = Math.max(1, $('summary-scroll').getBoundingClientRect().height -
    $('summary').getBoundingClientRect().height);
  setSummaryActive(y >= start - 1 && y < start + distance);
}
// ===== エンディング =====
function updateEnding(p) {
  endingAnimation.seek(1 - clamp(p / .65));
  const show = clamp((p - .65) / .25);
  alpha($('ending-text'), show);
  $('ending-text').style.transform = `translateY(${15 * (1 - show)}px)`;
}

// ===== スクロール制御 =====
// 画面固定は全場面で CSS sticky。ScrollTrigger に pin をさせない。
// 画像のロード順によって固定要素の幅や高さが変化する問題を避ける。
const scenes = [
  ['intro', updateIntro], ['sea', updateSea], ['drying', updateDrying],
  ['water', updateWater], ['cooking', updateCooking], ['summary', updateSummary], ['ending', updateEnding]
].map(([name, render]) => ({ name, render, track: $(name + '-scroll'), panel: $(name), last: null }));
function sceneProgress(scene) {
  const rect = scene.track.getBoundingClientRect();
  const distance = Math.max(1, rect.height - scene.panel.getBoundingClientRect().height);
  return clamp(-rect.top / distance);
}
function renderScene(scene) {
  const p = sceneProgress(scene);
  if (scene.last !== p) { scene.last = p; scene.render(p); }
}
function renderAll() { scenes.forEach(renderScene); }
let rafPending = false;
function scheduleRender() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    gateWater();
    renderAll();
  });
}
// native scroll は04のロックを保証し、CDN不調時にも静止画の演出を動かす。
window.addEventListener('scroll', () => {
  protectIntroScroll();
  if (introPhase === 'dialogue' && window.scrollY < introStartY() - 1) resetIntro();
  if (!introScrollLocked && introPhase === 'waiting' && window.scrollY >= Math.ceil(introStartY())) {
    startIntroPlayback();
  }
  gateWater();
  syncSummaryAnimation();
  scheduleRender();
}, { passive: true });
window.addEventListener('resize', () => {
  syncSummaryAnimation();
  scheduleRender();
});
window.addEventListener('pageshow', () => {
  if (introPhase === 'waiting' && window.scrollY >= Math.ceil(introStartY())) startIntroPlayback();
  syncSummaryAnimation();
  scheduleRender();
});
// 授業のGSAP / ScrollTrigger は進捗更新に使用。pinや個別のrefreshは不要。
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  for (const scene of scenes) {
    const triggerOptions = {
      trigger: scene.track,
      start: 'top top', end: 'bottom bottom',
      onUpdate: scheduleRender,
      onRefresh: scheduleRender
    };
    if (scene.name === 'intro') {
      triggerOptions.onEnter = startIntroPlayback;
      triggerOptions.onLeaveBack = resetIntro;
    } else if (scene.name === 'summary') {
      triggerOptions.onEnter = () => setSummaryActive(true);
      triggerOptions.onEnterBack = () => setSummaryActive(true);
      triggerOptions.onLeave = () => setSummaryActive(false);
      triggerOptions.onLeaveBack = () => setSummaryActive(false);
    }
    ScrollTrigger.create(triggerOptions);
  }
}
function refreshLayout() {
  if (window.ScrollTrigger) ScrollTrigger.refresh();
  syncSummaryAnimation();
  scheduleRender();
}
renderAll();
syncSummaryAnimation();
window.addEventListener('load', refreshLayout, { once: true });
if (document.fonts) document.fonts.ready.then(refreshLayout);
scheduleRender();
