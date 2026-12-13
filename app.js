(() => {
  'use strict';

  const CANVAS_WIDTH = 1080;
  const CANVAS_HEIGHT = 1440;
  const HKO_ENDPOINT = 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=tc';
  const HKO_TIMEOUT_MS = 4500;

  const EVERYDAY_PLUSH = [
    'assets/plush/plush-01.jpeg',
    'assets/plush/plush-02.jpeg',
    'assets/plush/plush-03.jpeg',
    'assets/plush/plush-04.jpeg',
    'assets/plush/plush-05.jpeg',
    'assets/plush/plush-06.jpeg',
    'assets/plush/plush-07.jpeg',
    'assets/plush/plush-08.jpeg'
  ];

  const HOLIDAY_PLUSH_MAP = {
    christmas: 'assets/plush/plush-holiday-christmas.jpg',
    cny: 'assets/plush/plush-holiday-cny.jpg',
    cny_eve: 'assets/plush/plush-holiday-cny.jpg',
    mid_autumn: 'assets/plush/plush-holiday-midautumn.jpg'
  };

  const UNIQUE_HOLIDAY_PLUSH = [
    'assets/plush/plush-holiday-christmas.jpg',
    'assets/plush/plush-holiday-cny.jpg',
    'assets/plush/plush-holiday-midautumn.jpg'
  ];

  const ASSETS = {
    landscape: [
      'assets/landscape/landscape-01.jpg', // 青綠山水晨霧
      'assets/landscape/landscape-02.jpg', // 春柳煙嵐
      'assets/landscape/landscape-03.jpg', // 夏荷遠山
      'assets/landscape/landscape-04.jpg', // 秋山紅葉
      'assets/landscape/landscape-05.jpg', // 冬雪寒松
      'assets/landscape/landscape-06.jpg'  // 朝陽雲海
    ],
    plush: [...EVERYDAY_PLUSH, ...UNIQUE_HOLIDAY_PLUSH]
  };

  const WEEKDAYS_TC = ['日', '一', '二', '三', '四', '五', '六'];

  const SC_TO_TC_MAP = {
    '惊蛰': '驚蟄',
    '谷雨': '穀雨',
    '小满': '小滿',
    '芒种': '芒種',
    '处暑': '處暑',
    '腊': '臘',
    '闰': '閏'
  };

  const state = {
    style: 'landscape',
    imageIndex: { landscape: 0, plush: 0 },
    imageCache: new Map(),
    calendar: null,
    weather: null,
    pool: [],
    reminderIndex: 0,
    userCycled: false,
    feedbackTimer: null
  };

  const dom = {
    canvas: document.getElementById('greeting-canvas'),
    btnLandscape: document.getElementById('btn-style-landscape'),
    btnPlush: document.getElementById('btn-style-plush'),
    btnNext: document.getElementById('btn-next'),
    btnSave: document.getElementById('btn-save'),
    feedback: document.getElementById('save-feedback')
  };

  const ctx = dom.canvas.getContext('2d');

  function toTraditionalChinese(text) {
    if (!text) return '';
    let result = String(text);
    for (const [sc, tc] of Object.entries(SC_TO_TC_MAP)) {
      result = result.split(sc).join(tc);
    }
    return result;
  }

  function formatYmd(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getSeasonKey(month) {
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }

  function getSeasonalDefaultLandscapeIndex(month) {
    const season = getSeasonKey(month);
    if (season === 'spring') return 1; // 春柳煙嵐
    if (season === 'summer') return 2; // 夏荷遠山
    if (season === 'autumn') return 3; // 秋山紅葉
    return 4; // 冬雪寒松
  }

  function getLunarFallback(date) {
    try {
      const formatted = new Intl.DateTimeFormat('zh-Hant-HK-u-ca-chinese', {
        month: 'long',
        day: 'numeric'
      }).format(date);
      // 轉成簡潔農曆寫法（例如「十一月4」或「冬月初四」）
      return toTraditionalChinese(formatted).replace(/\s+/g, '');
    } catch {
      return '';
    }
  }

  function getCalendarInfo(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = WEEKDAYS_TC[date.getDay()];
    const ymd = formatYmd(date);
    const gregorianText = `${year}年${month}月${day}日（${weekday}）`;

    let lunarText = '';
    let solarTerm = '';

    if (typeof window.Solar !== 'undefined') {
      try {
        const solar = window.Solar.fromYmd(year, month, day);
        const lunar = solar.getLunar();
        const rawMonth = toTraditionalChinese(lunar.getMonthInChinese());
        const rawDay = toTraditionalChinese(lunar.getDayInChinese());
        lunarText = `${rawMonth}月${rawDay}`;
        const rawJieQi = typeof solar.getJieQi === 'function'
          ? solar.getJieQi()
          : (typeof lunar.getJieQi === 'function' ? lunar.getJieQi() : '');
        solarTerm = toTraditionalChinese(rawJieQi);
      } catch {
        lunarText = getLunarFallback(date);
      }
    } else {
      lunarText = getLunarFallback(date);
    }

    if (!solarTerm && window.SOLAR_TERMS_FALLBACK && window.SOLAR_TERMS_FALLBACK[ymd]) {
      solarTerm = window.SOLAR_TERMS_FALLBACK[ymd];
    }

    const holiday = window.HK_HOLIDAYS && window.HK_HOLIDAYS[ymd]
      ? window.HK_HOLIDAYS[ymd]
      : null;

    return {
      date,
      ymd,
      month,
      weekdayIndex: date.getDay(),
      season: getSeasonKey(month),
      gregorianText,
      lunarText,
      solarTerm,
      holiday
    };
  }

  function extractPlaceValue(section, preferredPlace) {
    if (!section || !Array.isArray(section.data) || section.data.length === 0) {
      return null;
    }
    const exact = section.data.find(
      (item) => item && item.place === preferredPlace && typeof item.value === 'number'
    );
    if (exact) return Math.round(exact.value);

    const valid = section.data.filter((item) => item && typeof item.value === 'number');
    if (valid.length === 0) return null;
    const avg = valid.reduce((sum, item) => sum + item.value, 0) / valid.length;
    return Math.round(avg);
  }

  async function fetchHKOWeather() {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), HKO_TIMEOUT_MS);

    try {
      const response = await fetch(HKO_ENDPOINT, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) return null;

      const data = await response.json();
      if (!data || typeof data !== 'object') return null;

      const temp = extractPlaceValue(data.temperature, '香港天文台');
      const humidity = extractPlaceValue(data.humidity, '香港天文台');

      let warnings = [];
      if (Array.isArray(data.warningMessage)) {
        warnings = data.warningMessage.filter((w) => typeof w === 'string' && w.trim().length > 0);
      } else if (typeof data.warningMessage === 'string' && data.warningMessage.trim().length > 0) {
        warnings = [data.warningMessage.trim()];
      }

      return { temp, humidity, warnings };
    } catch {
      // 讀取失敗或逾時時靜默跳過，不顯示任何錯誤訊息
      return null;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  function buildReminderPool(calendarInfo, weather) {
    const bank = window.REMINDER_BANK;
    const candidates = [];
    const seen = new Set();

    const pushList = (list, tier) => {
      if (!Array.isArray(list)) return;
      for (const text of list) {
        if (text && !seen.has(text)) {
          seen.add(text);
          candidates.push({ text, tier });
        }
      }
    };

    // 第一層：惡劣天氣警告
    if (weather && Array.isArray(weather.warnings) && weather.warnings.length > 0) {
      const combinedWarnings = weather.warnings.join(' ');
      let matchedAny = false;
      for (const rule of bank.warnings) {
        if (rule.keywords.some((kw) => combinedWarnings.includes(kw))) {
          pushList(rule.messages, 1);
          matchedAny = true;
        }
      }
      if (!matchedAny) {
        const genericRule = bank.warnings[bank.warnings.length - 1];
        pushList(genericRule.messages, 1);
      }
    }

    // 第二層：二十四節氣及香港公眾假期
    if (calendarInfo.solarTerm && bank.solarTerms[calendarInfo.solarTerm]) {
      pushList(bank.solarTerms[calendarInfo.solarTerm], 2);
    }
    if (calendarInfo.holiday && bank.holidays[calendarInfo.holiday.key]) {
      pushList(bank.holidays[calendarInfo.holiday.key], 2);
    }

    // 第三層：當日氣溫／濕度／週末提醒
    if (weather) {
      if (typeof weather.humidity === 'number' && weather.humidity > 85) {
        pushList(bank.weatherContext.highHumidity, 3);
      }
      if (typeof weather.temp === 'number') {
        if (weather.temp < 16) {
          pushList(bank.weatherContext.cold, 3);
        } else if (weather.temp < 21) {
          pushList(bank.weatherContext.coolMorning, 3);
        } else if (weather.temp >= 30) {
          pushList(bank.weatherContext.hot, 3);
        } else if (
          weather.temp >= 21 &&
          weather.temp < 28 &&
          (typeof weather.humidity !== 'number' || weather.humidity <= 80)
        ) {
          pushList(bank.weatherContext.pleasant, 3);
        }
      }
    }
    if (calendarInfo.weekdayIndex === 0 || calendarInfo.weekdayIndex === 6) {
      pushList(bank.weatherContext.weekend, 3);
    }

    // 第四層：春夏秋冬常規生活提醒
    pushList(bank.seasons[calendarInfo.season], 4);

    return candidates;
  }

  function loadImage(src) {
    if (state.imageCache.has(src)) {
      return Promise.resolve(state.imageCache.get(src));
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        state.imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawImageCover(img, width, height) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = width / height;
    let drawW = width;
    let drawH = height;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > canvasRatio) {
      drawH = height;
      drawW = height * imgRatio;
      offsetX = (width - drawW) / 2;
    } else {
      drawW = width;
      drawH = width / imgRatio;
      offsetY = (height - drawH) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }

  function formatTopMetaLine() {
    const { gregorianText, lunarText, solarTerm, holiday } = state.calendar;
    const parts = [gregorianText];

    if (solarTerm && lunarText) {
      parts.push(`${solarTerm}・${lunarText}`);
    } else if (solarTerm) {
      parts.push(solarTerm);
    } else if (holiday && lunarText) {
      parts.push(`${holiday.name}・${lunarText}`);
    } else if (lunarText) {
      parts.push(lunarText);
    }

    if (state.weather && typeof state.weather.temp === 'number') {
      parts.push(`${state.weather.temp}°C`);
    }

    return parts.join('・');
  }

  function wrapReminderLines(text) {
    const clean = text.trim();
    const chars = Array.from(clean);

    if (chars.length <= 9) {
      return [clean];
    }

    // 優先於自然標點位置分行（例如逗號、頓號、感嘆號）
    const breakMarks = ['，', '！', '、', '。'];
    for (let i = 0; i < chars.length; i++) {
      if (breakMarks.includes(chars[i]) && i >= 4 && i <= chars.length - 4) {
        const first = chars.slice(0, i + 1).join('').replace(/[，、]$/, '');
        const second = chars.slice(i + 1).join('');
        if (Array.from(first).length <= 10 && Array.from(second).length <= 10) {
          return [first, second];
        }
      }
    }

    // 否則平均分成兩行，避免孤字
    const mid = Math.ceil(chars.length / 2);
    return [chars.slice(0, mid).join(''), chars.slice(mid).join('')];
  }

  async function renderCard() {
    const list = ASSETS[state.style];
    const idx = state.imageIndex[state.style] % list.length;
    const src = list[idx];

    let img = null;
    try {
      img = await loadImage(src);
    } catch {
      img = null;
    }

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (img) {
      drawImageCover(img, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else {
      ctx.fillStyle = '#F3EDE2';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // 僅於畫面上方留白區加一層極淡柔光，確保高對比同時不遮擋下方主體
    const topWash = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT * 0.48);
    if (state.style === 'landscape') {
      topWash.addColorStop(0, 'rgba(250, 247, 240, 0.72)');
      topWash.addColorStop(0.7, 'rgba(250, 247, 240, 0.35)');
      topWash.addColorStop(1, 'rgba(250, 247, 240, 0)');
    } else {
      topWash.addColorStop(0, 'rgba(248, 242, 232, 0.65)');
      topWash.addColorStop(0.7, 'rgba(248, 242, 232, 0.25)');
      topWash.addColorStop(1, 'rgba(248, 242, 232, 0)');
    }
    ctx.fillStyle = topWash;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT * 0.48);

    // 1. 圖片上方單行資訊：公曆日期・農曆／節氣・氣溫
    const metaLine = formatTopMetaLine();
    const maxMetaWidth = CANVAS_WIDTH - 112;
    let metaFontSize = 33;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    while (metaFontSize > 24) {
      ctx.font = `600 ${metaFontSize}px "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
      if (ctx.measureText(metaLine).width <= maxMetaWidth) break;
      metaFontSize -= 1;
    }

    ctx.save();
    ctx.fillStyle = state.style === 'landscape' ? '#2F463D' : '#574638';
    ctx.shadowColor = 'rgba(255, 252, 246, 0.85)';
    ctx.shadowBlur = 8;
    ctx.fillText(metaLine, CANVAS_WIDTH / 2, 92);
    ctx.restore();

    // 細緻分隔線
    ctx.save();
    ctx.strokeStyle = state.style === 'landscape'
      ? 'rgba(47, 70, 61, 0.20)'
      : 'rgba(87, 70, 56, 0.20)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 136);
    ctx.lineTo(CANVAS_WIDTH - 140, 136);
    ctx.stroke();
    ctx.restore();

    // 2. 圖片中上方安全留白區：特大高對比暖心提醒
    const currentItem = state.pool[state.reminderIndex] || { text: '早晚記得添衣，多飲溫水保健康' };
    const lines = wrapReminderLines(currentItem.text);
    const maxLineLength = Math.max(...lines.map((l) => Array.from(l).length));
    const mainFontSize = maxLineLength >= 10 ? 64 : (maxLineLength >= 9 ? 68 : 74);
    const lineHeight = Math.round(mainFontSize * 1.38);

    const safeCenterY = state.style === 'landscape' ? 350 : 325;
    const startY = safeCenterY - ((lines.length - 1) * lineHeight) / 2;

    ctx.save();
    ctx.font = `700 ${mainFontSize}px "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = state.style === 'landscape' ? '#1A2420' : '#241C16';
    ctx.shadowColor = 'rgba(255, 252, 245, 0.96)';
    ctx.shadowBlur = 14;

    lines.forEach((line, index) => {
      const y = startY + index * lineHeight;
      ctx.fillText(line, CANVAS_WIDTH / 2, y);
    });
    ctx.restore();
  }

  function showFeedback(message) {
    if (state.feedbackTimer) {
      window.clearTimeout(state.feedbackTimer);
    }
    dom.feedback.textContent = message;
    state.feedbackTimer = window.setTimeout(() => {
      dom.feedback.textContent = '';
    }, 4000);
  }

  function setStyle(nextStyle) {
    if (state.style === nextStyle) return;
    state.style = nextStyle;

    const isLandscape = nextStyle === 'landscape';
    dom.btnLandscape.classList.toggle('is-active', isLandscape);
    dom.btnLandscape.setAttribute('aria-pressed', String(isLandscape));
    dom.btnPlush.classList.toggle('is-active', !isLandscape);
    dom.btnPlush.setAttribute('aria-pressed', String(!isLandscape));

    renderCard();
  }

  function nextReminder() {
    state.userCycled = true;
    if (state.pool.length > 1) {
      state.reminderIndex = (state.reminderIndex + 1) % state.pool.length;
    }
    const currentList = ASSETS[state.style];
    state.imageIndex[state.style] = (state.imageIndex[state.style] + 1) % currentList.length;
    renderCard();
  }

  function canvasToPngBlob() {
    return new Promise((resolve, reject) => {
      dom.canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas export failed'));
      }, 'image/png');
    });
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function saveOrShareCard() {
    dom.btnSave.disabled = true;
    try {
      const blob = await canvasToPngBlob();
      const filename = `每日生活提醒-${state.calendar.ymd}.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: '今日生活提醒',
            text: state.pool[state.reminderIndex]?.text || ''
          });
          showFeedback('已打開分享選單，可揀「儲存影像」或傳俾朋友');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') {
            return;
          }
        }
      }

      triggerDownload(blob, filename);
      showFeedback('圖片已下載，可喺手機「相簿」或「檔案」搵返俾朋友');
    } catch {
      showFeedback('請再試一次儲存圖片');
    } finally {
      dom.btnSave.disabled = false;
    }
  }

  function buildPlushPlaylist(calendarInfo) {
    const startIdx = (calendarInfo.date.getDate() - 1) % EVERYDAY_PLUSH.length;
    const rotatedEveryday = [
      ...EVERYDAY_PLUSH.slice(startIdx),
      ...EVERYDAY_PLUSH.slice(0, startIdx)
    ];

    const matchedHoliday = calendarInfo.holiday
      ? HOLIDAY_PLUSH_MAP[calendarInfo.holiday.key]
      : null;

    if (matchedHoliday) {
      const otherHoliday = UNIQUE_HOLIDAY_PLUSH.filter((src) => src !== matchedHoliday);
      return [matchedHoliday, ...rotatedEveryday, ...otherHoliday];
    }

    return [rotatedEveryday[0], ...UNIQUE_HOLIDAY_PLUSH, ...rotatedEveryday.slice(1)];
  }

  function preloadInitialAssets() {
    const currentSrc = ASSETS[state.style][state.imageIndex[state.style]];
    loadImage(currentSrc).catch(() => {});
    const altStyle = state.style === 'landscape' ? 'plush' : 'landscape';
    const altSrc = ASSETS[altStyle][state.imageIndex[altStyle]];
    loadImage(altSrc).catch(() => {});
  }

  async function init() {
    const now = new Date();
    state.calendar = getCalendarInfo(now);
    ASSETS.plush = buildPlushPlaylist(state.calendar);
    state.imageIndex.landscape = getSeasonalDefaultLandscapeIndex(state.calendar.month);
    state.imageIndex.plush = 0;

    // 先以曆法與季節資料即時繪製首屏，保證零等待
    state.pool = buildReminderPool(state.calendar, null);
    state.reminderIndex = 0;

    dom.btnLandscape.addEventListener('click', () => setStyle('landscape'));
    dom.btnPlush.addEventListener('click', () => setStyle('plush'));
    dom.btnNext.addEventListener('click', nextReminder);
    dom.btnSave.addEventListener('click', saveOrShareCard);

    preloadInitialAssets();
    await renderCard();

    // 背景靜默讀取香港天文台即時數據；成功則按四層優先次序自動升級刷新
    const weather = await fetchHKOWeather();
    if (weather) {
      state.weather = weather;
      const previousText = state.pool[state.reminderIndex]?.text;
      state.pool = buildReminderPool(state.calendar, weather);
      const hasTier1Warning = state.pool.length > 0 && state.pool[0].tier === 1;
      if (state.userCycled && !hasTier1Warning && previousText) {
        const preservedIdx = state.pool.findIndex((item) => item.text === previousText);
        state.reminderIndex = preservedIdx >= 0 ? preservedIdx : 0;
      } else {
        state.reminderIndex = 0;
      }
      await renderCard();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
