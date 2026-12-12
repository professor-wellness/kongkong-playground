/* 콩콩 놀이터 인식 엔진 — MediaPipe Tasks Vision (Apache-2.0)
   - 몸: PoseLandmarker lite. 한 번 추론으로 최대 두 사람, 사람 모양 마스크(놀이 세상 배경용)
   - 손: HandLandmarker. 손바닥 위치와 주먹 여부
   - GPU(WebGL)로 먼저 시도하고, 안 되면 CPU(WASM)로 바꾼다
   - 모델은 처음 한 번만 내려받는다(서비스 워커가 기기에 보관). 영상은 기기 밖으로 나가지 않는다 */
(function () {
  'use strict';
  const BASE = new URL('.', document.baseURI).href;
  const URLS = {
    lib: BASE + 'vendor/mediapipe/vision_bundle.mjs',
    wasm: BASE + 'vendor/mediapipe/wasm',
    pose: BASE + 'models/pose_landmarker_lite.task',
    hand: BASE + 'models/hand_landmarker.task'
  };
  /* 마스크는 이 크기로 줄여 쓴다(그릴 때 부드럽게 늘어나 가장자리가 자연스럽다) */
  const MASK_W = 160;

  const state = { step: '', pct: 0, delegate: null, listeners: new Set() };
  function report(step, pct) {
    state.step = step; if (pct !== undefined) state.pct = pct;
    state.listeners.forEach(f => { try { f(state); } catch (e) {} });
  }

  let libP = null, filesetP = null;
  function lib() { return libP || (libP = import(URLS.lib).catch(e => { libP = null; throw e; })); }
  function fileset() {
    return filesetP || (filesetP = lib().then(m => m.FilesetResolver.forVisionTasks(URLS.wasm)).catch(e => { filesetP = null; throw e; }));
  }

  /* 내려받기 진행률을 보여 주며 모델 파일을 읽는다 */
  const bufCache = {};
  async function fetchModel(key, label) {
    if (bufCache[key]) return bufCache[key];
    const res = await fetch(URLS[key]);
    if (!res.ok) throw new Error('모델 파일을 못 받았어요 (' + res.status + ')');
    const total = Number(res.headers.get('content-length')) || 0;
    if (!res.body) { const b = new Uint8Array(await res.arrayBuffer()); report(label, 1); return (bufCache[key] = b); }
    const reader = res.body.getReader(), parts = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      parts.push(value); got += value.length; if (total) report(label, Math.min(.99, got / total));
    }
    const out = new Uint8Array(got); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; });
    report(label, 1);
    return (bufCache[key] = out);
  }

  /* GPU로 만들고, 실패하면 CPU로 */
  async function create(Klass, key, label, opts) {
    const [fs, buf] = await Promise.all([fileset(), fetchModel(key, label)]);
    report(label + ' 준비', 1);
    const want = state.delegate || (forceCpu() ? 'CPU' : 'GPU');
    try {
      const t = await Klass.createFromOptions(fs, { baseOptions: { modelAssetBuffer: buf, delegate: want }, runningMode: 'VIDEO', ...opts });
      state.delegate = want; return t;
    } catch (e) {
      if (want === 'CPU') throw e;
      const t = await Klass.createFromOptions(fs, { baseOptions: { modelAssetBuffer: buf, delegate: 'CPU' }, runningMode: 'VIDEO', ...opts });
      state.delegate = 'CPU'; return t;
    }
  }
  function forceCpu() { return /[?&]cpu=1/.test(location.search); }

  /* 같은 작업에 시각이 거꾸로 들어가면 오류가 나므로 늘 증가하게 만든다 */
  let lastTs = 0;
  const stamp = () => { const t = Math.max(lastTs + 1, Math.round(performance.now())); lastTs = t; return t; };

  /* ---------- 몸 ---------- */
  let poseP = null, poseTask = null, poseOpt = { numPoses: 1, masks: false };
  async function pose(opt = {}) {
    const want = { numPoses: opt.numPoses || 1, masks: !!opt.masks };
    if (!poseP) poseP = (async () => {
      const { PoseLandmarker } = await lib();
      poseTask = await create(PoseLandmarker, 'pose', '몸 인식 자료 받기', { numPoses: want.numPoses, outputSegmentationMasks: want.masks, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 });
      poseOpt = want; return poseTask;
    })().catch(e => { poseP = null; throw e; });
    await poseP;
    if (want.numPoses !== poseOpt.numPoses || want.masks !== poseOpt.masks) {
      report('인식 설정 바꾸기');
      await poseTask.setOptions({ numPoses: want.numPoses, outputSegmentationMasks: want.masks });
      poseOpt = want;
    }
    return poseTask;
  }
  /* 마스크를 작은 알파 버퍼로 줄인다. 여러 사람 마스크는 큰 값을 쓴다 */
  const maskBuf = { w: 0, h: 0, a: null, img: null, canvas: null, at: 0, empty: 0, broken: false };
  function takeMasks(masks) {
    if (!masks || !masks.length) return false;
    const m0 = masks[0], sw = m0.width, sh = m0.height, w = MASK_W, h = Math.max(1, Math.round(MASK_W * sh / sw));
    if (maskBuf.w !== w || maskBuf.h !== h) {
      maskBuf.w = w; maskBuf.h = h; maskBuf.canvas = document.createElement('canvas'); maskBuf.canvas.width = w; maskBuf.canvas.height = h;
      maskBuf.img = maskBuf.canvas.getContext('2d').createImageData(w, h); maskBuf.a = new Float32Array(w * h);
    }
    const A = maskBuf.a; A.fill(0);
    masks.forEach(m => {
      const f = m.getAsFloat32Array(), mw = m.width, mh = m.height, kx = mw / w, ky = mh / h;
      if (window.__maskDbg) { let mx = 0; for (let i = 0; i < f.length; i += 97) mx = Math.max(mx, f[i]); window.__maskDbg.push([mw, mh, f.length, mx]); }
      for (let y = 0; y < h; y++) {
        const row = Math.min(mh - 1, Math.floor((y + .5) * ky)) * mw;
        for (let x = 0; x < w; x++) { const v = f[row + Math.min(mw - 1, Math.floor((x + .5) * kx))]; const i = y * w + x; if (v > A[i]) A[i] = v; }
      }
    });
    /* 일부 GPU는 마스크를 0으로만 돌려준다. 사람이 있는데 계속 비어 있으면 마스크를 못 쓰는 기기로 본다 */
    let any = false; for (let i = 0; i < A.length; i += 7) if (A[i] > .05) { any = true; break; }
    maskBuf.empty = any ? 0 : maskBuf.empty + 1; if (maskBuf.empty > 12) maskBuf.broken = true;
    if (!any) return false;
    const d = maskBuf.img.data;
    for (let i = 0, j = 3; i < A.length; i++, j += 4) {
      /* 가장자리를 살짝 단단하게: 0.25 아래는 투명, 0.75 위는 불투명 */
      const v = Math.max(0, Math.min(1, (A[i] - .25) * 2));
      d[j - 3] = d[j - 2] = d[j - 1] = 255; d[j] = v * 255;
    }
    maskBuf.canvas.getContext('2d').putImageData(maskBuf.img, 0, 0);
    maskBuf.at = performance.now();
    return true;
  }
  /* 한 장면 추론. 돌려주는 값: { poses: [33개 관절 배열...], mask: 갱신 여부 } */
  function detectPose(video) {
    if (!poseTask) return { poses: [], mask: false };
    let out = { poses: [], mask: false };
    poseTask.detectForVideo(video, stamp(), r => {
      out.poses = (r.landmarks || []).map(lm => lm.map(p => ({ x: p.x, y: p.y, z: p.z, visibility: p.visibility ?? 1 })));
      if (poseOpt.masks) out.mask = takeMasks(r.segmentationMasks);
    });
    return out;
  }

  /* ---------- 손 ---------- */
  let handP = null, handTask = null, handN = 2;
  async function hands(opt = {}) {
    const n = opt.numHands || 2;
    if (!handP) handP = (async () => {
      const { HandLandmarker } = await lib();
      handTask = await create(HandLandmarker, 'hand', '손 인식 자료 받기', { numHands: n, minHandDetectionConfidence: .55, minHandPresenceConfidence: .5, minTrackingConfidence: .5 });
      handN = n; return handTask;
    })().catch(e => { handP = null; throw e; });
    await handP;
    if (n !== handN) { await handTask.setOptions({ numHands: n }); handN = n; }
    return handTask;
  }
  /* 돌려주는 값: { lms: [21개 관절 배열...], hd: [{label}] } — 예전 손 인식과 같은 모양 */
  function detectHands(video) {
    if (!handTask) return { lms: [], hd: [] };
    const r = handTask.detectForVideo(video, stamp());
    return { lms: r.landmarks || [], hd: (r.handedness || r.handednesses || []).map(h => ({ label: h && h[0] ? h[0].categoryName : 'Left' })) };
  }

  /* 사진 한 장에서 얼굴 자리 찾기(동화 주인공 사진 자동 맞춤): 몸 모델의 코·눈·귀 관절을 쓴다 */
  let imgPoseP = null;
  async function facePoint(img) {
    if (!imgPoseP) imgPoseP = (async () => {
      const { PoseLandmarker } = await lib();
      const [fs, buf] = await Promise.all([fileset(), fetchModel('pose', '얼굴 찾기 준비')]);
      return PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetBuffer: buf, delegate: 'CPU' }, runningMode: 'IMAGE', numPoses: 1 });
    })().catch(e => { imgPoseP = null; throw e; });
    const t = await imgPoseP, r = t.detect(img), lm = r.landmarks && r.landmarks[0];
    if (!lm) return null;
    const pts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => lm[i]).filter(p => (p.visibility ?? 1) > .3);
    if (pts.length < 3) return null;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const ear = Math.hypot(lm[7].x - lm[8].x, lm[7].y - lm[8].y) || Math.max(...xs) - Math.min(...xs);
    return { x: cx, y: cy - ear * .1, size: ear * 1.9 };
  }

  function close() { /* 작업은 앱이 살아 있는 동안 계속 재사용한다(다시 만드는 데 몇 초 걸림) */ }
  /* 미리 내려받기: 첫 화면이 뜬 뒤 쉬는 동안 몸 인식 자료를 받아 둔다 */
  function prefetch() { fetchModel('pose', '몸 인식 자료 받기').catch(() => {}); lib().catch(() => {}); }

  window.VISION = {
    pose, detectPose, hands, detectHands, facePoint, close, prefetch,
    get maskBroken() { return maskBuf.broken; },
    get mask() { return maskBuf.canvas && performance.now() - maskBuf.at < 600 ? maskBuf.canvas : null; },
    get delegate() { return state.delegate; },
    get step() { return state.step; }, get pct() { return state.pct; },
    onProgress(f) { state.listeners.add(f); return () => state.listeners.delete(f); },
    ready: { get pose() { return !!poseTask; }, get hands() { return !!handTask; } }
  };
})();
