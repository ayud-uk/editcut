/* EditCut — logika editor video di browser (vanilla JS, tanpa dependensi) */
(function () {
  'use strict';

  // ---------- Elemen ----------
  var video = document.getElementById('video');
  var music = document.getElementById('music');
  var previewWrap = document.getElementById('previewWrap');
  var textLayer = document.getElementById('textLayer');
  var emptyState = document.getElementById('emptyState');
  var videoInput = document.getElementById('videoInput');
  var audioInput = document.getElementById('audioInput');
  var audioName = document.getElementById('audioName');
  var playBtn = document.getElementById('playBtn');
  var currentTimeEl = document.getElementById('currentTime');
  var durationEl = document.getElementById('duration');
  var seekBar = document.getElementById('seekBar');
  var speedSelect = document.getElementById('speedSelect');
  var timeline = document.getElementById('timeline');
  var trimArea = document.getElementById('trimArea');
  var trimHandleStart = document.getElementById('trimHandleStart');
  var trimHandleEnd = document.getElementById('trimHandleEnd');
  var playhead = document.getElementById('playhead');
  var trimLabel = document.getElementById('trimLabel');
  var trimStartInput = document.getElementById('trimStartInput');
  var trimEndInput = document.getElementById('trimEndInput');
  var resetTrimBtn = document.getElementById('resetTrimBtn');
  var volumeInput = document.getElementById('volumeInput');
  var muteBtn = document.getElementById('muteBtn');
  var musicVolumeInput = document.getElementById('musicVolumeInput');
  var filterList = document.getElementById('filterList');
  var textInput = document.getElementById('textInput');
  var textPosition = document.getElementById('textPosition');
  var textSize = document.getElementById('textSize');
  var textColor = document.getElementById('textColor');
  var addTextBtn = document.getElementById('addTextBtn');
  var textList = document.getElementById('textList');
  var exportBtn = document.getElementById('exportBtn');
  var exportStatus = document.getElementById('exportStatus');
  var textTrack = document.getElementById('textTrack');
  var toolBtns = document.querySelectorAll('.tool-btn');
  // Terjemah Teks (MyMemory API, gratis tanpa kunci)
  var translateSource = document.getElementById('translateSource');
  var translateSourceLang = document.getElementById('translateSourceLang');
  var translateTargetLang = document.getElementById('translateTargetLang');
  var translateBtn = document.getElementById('translateBtn');
  var translateResult = document.getElementById('translateResult');
  var translateStatus = document.getElementById('translateStatus');
  var translateUseBtn = document.getElementById('translateUseBtn');
  var translateCopyBtn = document.getElementById('translateCopyBtn');

  // ---------- State ----------
  var duration = 0;
  var trimStart = 0;
  var trimEnd = 0;
  var currentFilter = 'normal';
  var overlays = [];
  var overlayId = 0;
  var isExporting = false;
  var videoObjectUrl = null;
  var audioObjectUrl = null;
  var wasMutedBeforeExport = false;

  // Graf audio musik (dibuat sekali, hanya bila ekspor memakai musik)
  var musicAudioCtx = null;
  var musicSource = null;
  var musicGain = null;

  var FILTERS = [
    { id: 'normal', label: 'Normal', desc: 'Tanpa filter', css: 'none' },
    { id: 'bw', label: 'Hitam-Putih', desc: 'Grayscale penuh', css: 'grayscale(1)' },
    { id: 'sepia', label: 'Sepia', desc: 'Nada cokelat klasik', css: 'sepia(1)' },
    { id: 'kontras', label: 'Kontras Tinggi', desc: 'Warna lebih tegas', css: 'contrast(1.5) saturate(1.2)' },
    { id: 'hangat', label: 'Hangat', desc: 'Nada kuning keemasan', css: 'sepia(0.4) saturate(1.4) hue-rotate(-10deg) brightness(1.05)' },
    { id: 'dingin', label: 'Dingin', desc: 'Nada biru sejuk', css: 'brightness(1.05) contrast(1.1) saturate(1.3) hue-rotate(170deg)' }
  ];

  function filterCss(id) {
    var i, f;
    for (i = 0; i < FILTERS.length; i++) {
      f = FILTERS[i];
      if (f.id === id) return f.css;
    }
    return 'none';
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
  }

  function setStatus(text) {
    exportStatus.textContent = text;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // ---------- Filter ----------
  function renderFilters() {
    filterList.innerHTML = '';
    FILTERS.forEach(function (f) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn' + (f.id === currentFilter ? ' active' : '');
      btn.textContent = f.label;
      var small = document.createElement('small');
      small.textContent = f.desc;
      btn.appendChild(small);
      btn.addEventListener('click', function () {
        currentFilter = f.id;
        applyFilter();
        renderFilters();
      });
      filterList.appendChild(btn);
    });
  }

  function applyFilter() {
    var css = filterCss(currentFilter);
    video.style.filter = css === 'none' ? '' : css;
  }

  // ---------- Teks overlay ----------
  function renderTextTrack() {
    if (!textTrack) return;
    textTrack.innerHTML = '';
    if (overlays.length === 0) {
      var empty = document.createElement('span');
      empty.className = 'text-track-empty';
      empty.textContent = 'Belum ada teks overlay.';
      textTrack.appendChild(empty);
      return;
    }
    overlays.forEach(function (item) {
      var chip = document.createElement('span');
      chip.className = 'text-chip';
      chip.textContent = item.text;
      chip.title = item.text;
      textTrack.appendChild(chip);
    });
  }

  function renderOverlays() {
    textLayer.innerHTML = '';
    textList.innerHTML = '';
    renderTextTrack();
    overlays.forEach(function (item) {
      var div = document.createElement('div');
      div.className = 'text-overlay pos-' + item.position;
      div.textContent = item.text;
      div.style.fontSize = item.size + 'px';
      div.style.color = item.color;
      textLayer.appendChild(div);

      var li = document.createElement('li');
      var span = document.createElement('span');
      span.textContent = item.text + ' — ' + item.position + ', ' + item.size + 'px';
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'delete-text';
      del.textContent = 'Hapus';
      del.addEventListener('click', function () {
        overlays = overlays.filter(function (o) { return o.id !== item.id; });
        renderOverlays();
      });
      li.appendChild(span);
      li.appendChild(del);
      textList.appendChild(li);
    });
    if (overlays.length === 0) {
      var empty = document.createElement('li');
      empty.textContent = 'Belum ada teks. Tambahkan teks di atas.';
      textList.appendChild(empty);
    }
  }

  addTextBtn.addEventListener('click', function () {
    var text = textInput.value.trim();
    if (!text) {
      setStatus('Tulis teks dulu sebelum menambahkan.');
      textInput.focus();
      return;
    }
    overlayId += 1;
    overlays.push({
      id: overlayId,
      text: text,
      position: textPosition.value,
      size: parseInt(textSize.value, 10) || 32,
      color: textColor.value
    });
    textInput.value = '';
    renderOverlays();
    setStatus('Teks ditambahkan.');
  });

  textInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') addTextBtn.click();
  });

  // ---------- Toolbar kiri (ganti panel properti) ----------
  function showPanel(panelId) {
    document.querySelectorAll('.panel-section').forEach(function (section) {
      section.classList.toggle('active', section.id === panelId);
    });
    toolBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-panel') === panelId);
    });
  }
  toolBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      showPanel(btn.getAttribute('data-panel'));
    });
  });

  // ---------- Terjemah Teks (MyMemory API, gratis tanpa kunci) ----------
  var INDONESIAN_WORDS = ['yang', 'dan', 'dengan', 'untuk', 'dari', 'adalah', 'saya', 'kamu', 'tidak', 'bisa', 'ini', 'itu', 'video', 'teks', 'selamat', 'terima', 'kasih', 'jangan', 'sudah', 'akan', 'juga', 'atau', 'pada', 'dalam', 'sangat', 'bagus', 'halo', 'selamat pagi', 'selamat siang'];

  function detectLanguage(text) {
    var lower = ' ' + text.toLowerCase() + ' ';
    var hits = 0;
    INDONESIAN_WORDS.forEach(function (word) {
      if (lower.indexOf(' ' + word + ' ') !== -1 || lower.indexOf(word) !== -1) hits += 1;
    });
    return hits >= 2 ? 'id' : 'en';
  }

  function setTranslateStatus(text, kind) {
    translateStatus.textContent = text;
    translateStatus.className = 'translate-status' + (kind ? ' ' + kind : '');
  }

  function setTranslated(text) {
    translateResult.value = text;
    var hasResult = !!text;
    translateUseBtn.disabled = !hasResult;
    translateCopyBtn.disabled = !hasResult;
  }

  translateBtn.addEventListener('click', function () {
    var sourceText = translateSource.value.trim();
    if (!sourceText) {
      setTranslateStatus('Tulis dulu teks yang mau diterjemahkan.', 'error');
      translateSource.focus();
      return;
    }
    var target = translateTargetLang.value;
    var source = translateSourceLang.value;
    if (source === 'auto') source = detectLanguage(sourceText);
    if (source === target) {
      setTranslated(sourceText);
      setTranslateStatus('Bahasa sumber dan tujuan sama, jadi teks ditampilkan apa adanya.', 'success');
      return;
    }
    translateBtn.disabled = true;
    setTranslateStatus('Menerjemahkan…');
    setTranslated('');
    var url = 'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(sourceText) + '&langpair=' +
      encodeURIComponent(source) + '|' + encodeURIComponent(target);
    fetch(url)
      .then(function (response) {
        if (!response.ok) throw new Error('Server terjemahan menjawab dengan status ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || !data.responseData || !data.responseData.translatedText) {
          throw new Error('Respons API tidak berisi hasil terjemahan.');
        }
        if (data.responseStatus && data.responseStatus !== 200) {
          var msg = (data.responseDetails || 'Terjemahan gagal.') + '';
          if (/MYMEMORY WARNING/i.test(msg) || /USED ALL AVAILABLE FREE/i.test(msg)) {
            throw new Error('Kuota terjemahan gratis hari ini sudah habis. Coba lagi besok.');
          }
          if (/QUERY LENGTH LIMIT/i.test(msg) || /limit/i.test(msg)) {
            throw new Error('Teks terlalu panjang untuk API gratis. Coba teks yang lebih pendek.');
          }
          throw new Error(msg);
        }
        var translated = data.responseData.translatedText;
        if (/QUERY LENGTH LIMIT/i.test(translated)) {
          throw new Error('Teks terlalu panjang untuk API gratis. Coba teks yang lebih pendek.');
        }
        if (/MYMEMORY WARNING/i.test(translated) || /USED ALL AVAILABLE FREE/i.test(translated) ||
            (data.responseDetails && /MYMEMORY WARNING/i.test(data.responseDetails))) {
          throw new Error('Kuota terjemahan gratis hari ini sudah habis. Coba lagi besok.');
        }
        setTranslated(translated);
        setTranslateStatus('Terjemahan selesai.', 'success');
      })
      .catch(function (err) {
        setTranslated('');
        var detail = err && err.message ? err.message : 'Terjadi kesalahan tak terduga.';
        setTranslateStatus('Terjemahan gagal: ' + detail + ' Periksa koneksi internetmu, lalu coba lagi.', 'error');
      })
      .then(function () {
        translateBtn.disabled = false;
      });
  });

  translateUseBtn.addEventListener('click', function () {
    var text = translateResult.value.trim();
    if (!text) {
      setTranslateStatus('Belum ada hasil terjemahan untuk dipakai.', 'error');
      return;
    }
    overlayId += 1;
    overlays.push({
      id: overlayId,
      text: text,
      position: textPosition.value,
      size: parseInt(textSize.value, 10) || 32,
      color: textColor.value
    });
    renderOverlays();
    setStatus('Hasil terjemahan ditambahkan sebagai teks overlay.');
    setTranslateStatus('Hasil terjemahan sudah ditambahkan ke video.', 'success');
  });

  translateCopyBtn.addEventListener('click', function () {
    var text = translateResult.value;
    if (!text) return;
    function done() { setTranslateStatus('Hasil terjemahan disalin.', 'success'); }
    function fallbackCopy() {
      translateResult.select();
      try {
        document.execCommand('copy');
        done();
      } catch (e) {
        setTranslateStatus('Gagal menyalin. Salin manual dari kolom hasil.', 'error');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallbackCopy);
    } else {
      fallbackCopy();
    }
  });

  // ---------- Upload video ----------
  videoInput.addEventListener('change', function () {
    var file = videoInput.files && videoInput.files[0];
    if (!file) return;
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    videoObjectUrl = URL.createObjectURL(file);
    video.src = videoObjectUrl;
    video.load();
    emptyState.classList.add('hidden');
    setStatus('Memuat video: ' + file.name);
  });

  video.addEventListener('loadedmetadata', function () {
    duration = video.duration || 0;
    trimStart = 0;
    trimEnd = duration;
    durationEl.textContent = formatTime(duration);
    currentTimeEl.textContent = formatTime(0);
    seekBar.value = '0';
    trimStartInput.max = String(duration);
    trimEndInput.max = String(duration);
    trimEndInput.value = duration.toFixed(1);
    trimStartInput.value = '0';
    exportBtn.disabled = false;
    updateTrimUI();
    updateTimeUI();
    setStatus('Video siap diedit.');
  });

  video.addEventListener('error', function () {
    setStatus('Video tidak bisa dibuka. Coba file MP4 atau WebM lain.');
  });

  // ---------- Upload musik ----------
  audioInput.addEventListener('change', function () {
    var file = audioInput.files && audioInput.files[0];
    if (!file) return;
    if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
    audioObjectUrl = URL.createObjectURL(file);
    music.src = audioObjectUrl;
    music.load();
    applyMusicVolume();
    audioName.textContent = 'Musik: ' + file.name;
    setStatus('Musik latar dimuat: ' + file.name);
  });

  music.addEventListener('error', function () {
    audioName.textContent = 'Musik tidak bisa dibuka. Coba file MP3 atau WAV lain.';
  });

  // ---------- Volume & mute ----------
  function applyMusicVolume() {
    var v = parseFloat(musicVolumeInput.value) || 0;
    if (musicGain) {
      musicGain.gain.value = v;
    } else {
      music.volume = v;
    }
  }

  volumeInput.addEventListener('input', function () {
    video.volume = parseFloat(volumeInput.value) || 0;
    video.muted = video.volume === 0;
    updateMuteBtn();
  });

  muteBtn.addEventListener('click', function () {
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) {
      video.volume = 1;
      volumeInput.value = '1';
    }
    updateMuteBtn();
  });

  function updateMuteBtn() {
    muteBtn.textContent = video.muted ? '🔇 Senyap' : '🔊 Suara';
  }

  musicVolumeInput.addEventListener('input', applyMusicVolume);

  // ---------- Kecepatan ----------
  speedSelect.addEventListener('change', function () {
    video.playbackRate = parseFloat(speedSelect.value) || 1;
    music.playbackRate = video.playbackRate;
  });

  // ---------- Putar / jeda ----------
  function syncMusicToVideo() {
    if (!music.src) return;
    var target = clamp(video.currentTime - trimStart, 0, music.duration || 0);
    if (Math.abs(music.currentTime - target) > 0.3) {
      try { music.currentTime = target; } catch (e) { /* abaikan */ }
    }
  }

  function playBoth() {
    if (!video.src || duration === 0) {
      setStatus('Pilih video dulu untuk mulai memutar.');
      return;
    }
    if (video.currentTime < trimStart || video.currentTime >= trimEnd) {
      video.currentTime = trimStart;
    }
    syncMusicToVideo();
    var p = video.play();
    if (p && p.catch) p.catch(function () { setStatus('Browser menahan pemutaran otomatis. Tekan putar sekali lagi.'); });
    if (music.src) {
      var m = music.play();
      if (m && m.catch) m.catch(function () { /* musik boleh gagal tanpa menghentikan video */ });
    }
    playBtn.textContent = '⏸';
  }

  function pauseBoth() {
    video.pause();
    music.pause();
    playBtn.textContent = '▶';
  }

  playBtn.addEventListener('click', function () {
    if (video.paused) playBoth(); else pauseBoth();
  });

  video.addEventListener('play', function () { playBtn.textContent = '⏸'; });
  video.addEventListener('pause', function () {
    playBtn.textContent = '▶';
    if (!isExporting) music.pause();
  });
  video.addEventListener('ended', function () {
    pauseBoth();
    video.currentTime = trimStart;
  });

  // ---------- Waktu & seek ----------
  function updateTimeUI() {
    var t = video.currentTime || 0;
    currentTimeEl.textContent = formatTime(t);
    if (duration > 0) {
      seekBar.value = String((t / duration) * 100);
      playhead.style.left = ((t / duration) * 100) + '%';
    }
  }

  video.addEventListener('timeupdate', function () {
    if (!isExporting && duration > 0 && video.currentTime >= trimEnd) {
      video.currentTime = trimEnd;
      pauseBoth();
    }
    updateTimeUI();
  });

  seekBar.addEventListener('input', function () {
    if (!duration) return;
    video.currentTime = (parseFloat(seekBar.value) / 100) * duration;
    syncMusicToVideo();
    updateTimeUI();
  });

  function timeFromTimelineEvent(e) {
    var rect = timeline.getBoundingClientRect();
    var ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    return ratio * duration;
  }

  timeline.addEventListener('click', function (e) {
    if (!duration) return;
    if (e.target === trimHandleStart || e.target === trimHandleEnd) return;
    video.currentTime = timeFromTimelineEvent(e);
    syncMusicToVideo();
    updateTimeUI();
  });

  timeline.addEventListener('keydown', function (e) {
    if (!duration) return;
    if (e.key === 'ArrowLeft') video.currentTime = clamp(video.currentTime - 1, 0, duration);
    if (e.key === 'ArrowRight') video.currentTime = clamp(video.currentTime + 1, 0, duration);
    updateTimeUI();
  });

  // ---------- Trim ----------
  function updateTrimUI() {
    if (!duration) {
      trimArea.style.left = '0%';
      trimArea.style.right = '0%';
      trimHandleStart.style.left = '0%';
      trimHandleEnd.style.left = '100%';
      trimLabel.textContent = 'Trim: 00:00 – 00:00';
      return;
    }
    var leftPct = (trimStart / duration) * 100;
    var rightPct = 100 - (trimEnd / duration) * 100;
    trimArea.style.left = leftPct + '%';
    trimArea.style.right = rightPct + '%';
    trimHandleStart.style.left = 'calc(' + leftPct + '% - 7px)';
    trimHandleEnd.style.left = 'calc(' + (100 - rightPct) + '% - 7px)';
    trimLabel.textContent = 'Trim: ' + formatTime(trimStart) + ' – ' + formatTime(trimEnd);
    if (document.activeElement !== trimStartInput) trimStartInput.value = trimStart.toFixed(1);
    if (document.activeElement !== trimEndInput) trimEndInput.value = trimEnd.toFixed(1);
  }

  function setTrimStart(value) {
    if (!duration) return;
    trimStart = clamp(value, 0, Math.max(0, trimEnd - 0.1));
    if (video.currentTime < trimStart) video.currentTime = trimStart;
    updateTrimUI();
    updateTimeUI();
  }

  function setTrimEnd(value) {
    if (!duration) return;
    trimEnd = clamp(value, Math.min(duration, trimStart + 0.1), duration);
    if (video.currentTime > trimEnd) video.currentTime = trimEnd;
    updateTrimUI();
    updateTimeUI();
  }

  trimStartInput.addEventListener('change', function () {
    setTrimStart(parseFloat(trimStartInput.value) || 0);
  });
  trimEndInput.addEventListener('change', function () {
    setTrimEnd(parseFloat(trimEndInput.value) || duration);
  });

  resetTrimBtn.addEventListener('click', function () {
    if (!duration) return;
    trimStart = 0;
    trimEnd = duration;
    updateTrimUI();
  });

  function makeHandleDraggable(handle, isStart) {
    handle.addEventListener('pointerdown', function (e) {
      if (!duration) return;
      e.preventDefault();
      e.stopPropagation();
      handle.setPointerCapture(e.pointerId);
      var move = function (ev) {
        var t = timeFromTimelineEvent(ev);
        if (isStart) setTrimStart(t); else setTrimEnd(t);
      };
      var up = function () {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
    });
  }
  makeHandleDraggable(trimHandleStart, true);
  makeHandleDraggable(trimHandleEnd, false);

  // ---------- Ekspor ----------
  function canvasTextPosition(item, canvasW, canvasH, scale) {
    var size = item.size * scale;
    var x = canvasW / 2;
    var y = canvasH / 2;
    var align = 'center';
    if (item.position === 'atas') { x = canvasW / 2; y = canvasH * 0.12; }
    if (item.position === 'tengah') { x = canvasW / 2; y = canvasH / 2; }
    if (item.position === 'bawah') { x = canvasW / 2; y = canvasH * 0.88; }
    if (item.position === 'kiri-atas') { x = canvasW * 0.06; y = canvasH * 0.12; align = 'left'; }
    if (item.position === 'kanan-atas') { x = canvasW * 0.94; y = canvasH * 0.12; align = 'right'; }
    if (item.position === 'kiri-bawah') { x = canvasW * 0.06; y = canvasH * 0.88; align = 'left'; }
    if (item.position === 'kanan-bawah') { x = canvasW * 0.94; y = canvasH * 0.88; align = 'right'; }
    return { x: x, y: y, size: size, align: align };
  }

  function drawFrame(ctx, canvas) {
    var css = filterCss(currentFilter);
    try { ctx.filter = css; } catch (e) { ctx.filter = 'none'; }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    try { ctx.filter = 'none'; } catch (e) { /* abaikan */ }
    if (overlays.length === 0) return;
    var scale = canvas.width / Math.max(1, previewWrap.clientWidth);
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    overlays.forEach(function (item) {
      var pos = canvasTextPosition(item, canvas.width, canvas.height, scale);
      ctx.font = '800 ' + Math.round(pos.size) + 'px system-ui, Arial, sans-serif';
      ctx.fillStyle = item.color;
      ctx.textAlign = pos.align;
      var maxW = canvas.width * 0.9;
      var x = pos.x;
      if (pos.align === 'left') x = Math.min(x, canvas.width - maxW);
      ctx.fillText(item.text, x, pos.y, maxW);
    });
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  function pickMimeType() {
    var candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    if (typeof MediaRecorder === 'undefined') return '';
    for (var i = 0; i < candidates.length; i++) {
      try {
        if (MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
      } catch (e) { /* lanjut ke kandidat berikutnya */ }
    }
    return '';
  }

  exportBtn.addEventListener('click', function () {
    if (!video.src || !duration) {
      setStatus('Pilih video dulu sebelum mengekspor.');
      return;
    }
    if (typeof MediaRecorder === 'undefined' || typeof HTMLCanvasElement === 'undefined') {
      setStatus('Browser ini tidak mendukung ekspor MediaRecorder. Coba Chrome atau Edge terbaru.');
      return;
    }
    if (isExporting) return;
    isExporting = true;
    exportBtn.disabled = true;
    wasMutedBeforeExport = video.muted;
    setStatus('Mengekspor… jangan tutup tab ini.');

    var canvas = document.createElement('canvas');
    var scaleDown = Math.min(1, 1280 / (video.videoWidth || 1280));
    canvas.width = Math.round((video.videoWidth || 1280) * scaleDown);
    canvas.height = Math.round((video.videoHeight || 720) * scaleDown);
    var ctx = canvas.getContext('2d');

    var stream = canvas.captureStream(30);

    // Suara video: coba ambil lewat captureStream (bila browser mengizinkan).
    try {
      if (typeof video.captureStream === 'function') {
        var vStream = video.captureStream();
        vStream.getAudioTracks().forEach(function (track) { stream.addTrack(track); });
      }
    } catch (e) { /* suara video mungkin tidak ikut; ekspor tetap lanjut */ }

    // Musik latar: coba campur lewat Web Audio bila ada musik.
    var mixDest = null;
    try {
      if (music.src) {
        if (!musicAudioCtx) {
          musicAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
          musicSource = musicAudioCtx.createMediaElementSource(music);
          musicGain = musicAudioCtx.createGain();
          musicSource.connect(musicGain);
          musicGain.connect(musicAudioCtx.destination);
        }
        applyMusicVolume();
        mixDest = musicAudioCtx.createMediaStreamDestination();
        musicGain.connect(mixDest);
        mixDest.stream.getAudioTracks().forEach(function (track) { stream.addTrack(track); });
        if (musicAudioCtx.state === 'suspended') musicAudioCtx.resume();
      }
    } catch (e) { /* musik mungkin tidak ikut tercampur; ekspor tetap lanjut */ }

    var mimeType = pickMimeType();
    var recorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
    } catch (e) {
      setStatus('Gagal memulai perekaman ekspor di browser ini.');
      isExporting = false;
      exportBtn.disabled = false;
      return;
    }

    var chunks = [];
    recorder.ondataavailable = function (e) {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = function () {
      isExporting = false;
      exportBtn.disabled = false;
      pauseBoth();
      video.currentTime = trimStart;
      if (mixDest && musicGain) {
        try { musicGain.disconnect(mixDest); } catch (e) { /* abaikan */ }
      }
      if (chunks.length === 0) {
        setStatus('Ekspor menghasilkan file kosong. Coba lagi dengan video lain.');
        return;
      }
      var blob = new Blob(chunks, { type: 'video/webm' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'editcut-export.webm';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      setStatus('Ekspor selesai — file editcut-export.webm diunduh. Catatan: suara musik mungkin tidak ikut di semua browser.');
    };

    var drawId = 0;
    var stopped = false;
    function stopExport() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(drawId);
      if (recorder.state !== 'inactive') recorder.stop();
    }
    function drawLoop() {
      if (!isExporting) return;
      if (video.readyState >= 2) drawFrame(ctx, canvas);
      if (video.currentTime >= trimEnd || video.ended) {
        stopExport();
        return;
      }
      drawId = requestAnimationFrame(drawLoop);
    }

    var exportMs = Math.max(500, ((trimEnd - trimStart) / (video.playbackRate || 1)) * 1000);
    var safetyTimer = setTimeout(stopExport, exportMs + 1500);

    var originalOnStop = recorder.onstop;
    recorder.onstop = function () {
      clearTimeout(safetyTimer);
      originalOnStop();
    };

    try {
      video.currentTime = trimStart;
      video.muted = false;
      syncMusicToVideo();
      recorder.start(250);
      drawLoop();
      var playPromise = video.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function () {
          setStatus('Browser menahan pemutaran saat ekspor. Tekan putar, lalu coba ekspor lagi.');
          stopExport();
        });
      }
      if (music.src) {
        var mp = music.play();
        if (mp && mp.catch) mp.catch(function () { /* abaikan */ });
      }
    } catch (e) {
      clearTimeout(safetyTimer);
      setStatus('Ekspor gagal dimulai: ' + e.message);
      isExporting = false;
      exportBtn.disabled = false;
    }
  });

  // ---------- Inisialisasi ----------
  video.volume = 1;
  music.volume = parseFloat(musicVolumeInput.value) || 0.7;
  video.playbackRate = 1;
  music.playbackRate = 1;
  renderFilters();
  renderOverlays();
  updateTrimUI();
  updateMuteBtn();
  updateTimeUI();
})();
