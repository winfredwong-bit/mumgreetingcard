/**
 * 2026–2027 年香港政府憲報公眾假期表（跟隨香港特別行政區政府憲報，不跟從內地調休）
 * 另附部分傳統正日（若該年正日逢星期日而補假於翌日／第四日）以便當日亦可送上應節問候。
 */
window.HK_HOLIDAYS = {
  // 2026 年香港公眾假期（憲報）及部分傳統／重要節日
  '2026-01-01': { name: '元旦', key: 'new_year', gazetted: true },
  '2026-02-14': { name: '情人節', key: 'valentines', gazetted: false },
  '2026-02-16': { name: '歲晚團年', key: 'cny_eve', gazetted: false },
  '2026-02-17': { name: '農曆年初一', key: 'cny', gazetted: true },
  '2026-02-18': { name: '農曆年初二', key: 'cny', gazetted: true },
  '2026-02-19': { name: '農曆年初三', key: 'cny', gazetted: true },
  '2026-04-03': { name: '耶穌受難節', key: 'easter', gazetted: true },
  '2026-04-04': { name: '耶穌受難節翌日', key: 'easter', gazetted: true },
  '2026-04-05': { name: '清明節', key: 'ching_ming', gazetted: false },
  '2026-04-06': { name: '清明節翌日', key: 'ching_ming', gazetted: true },
  '2026-04-07': { name: '復活節星期一翌日', key: 'easter', gazetted: true },
  '2026-05-01': { name: '勞動節', key: 'labour_day', gazetted: true },
  '2026-05-24': { name: '佛誕', key: 'buddha', gazetted: false },
  '2026-05-25': { name: '佛誕翌日', key: 'buddha', gazetted: true },
  '2026-06-19': { name: '端午節', key: 'tuen_ng', gazetted: true },
  '2026-07-01': { name: '香港回歸紀念日', key: 'hksar_day', gazetted: true },
  '2026-09-25': { name: '中秋節', key: 'mid_autumn', gazetted: false },
  '2026-09-26': { name: '中秋節翌日', key: 'mid_autumn', gazetted: true },
  '2026-10-01': { name: '國慶日', key: 'national_day', gazetted: true },
  '2026-10-18': { name: '重陽節', key: 'chung_yeung', gazetted: false },
  '2026-10-19': { name: '重陽節翌日', key: 'chung_yeung', gazetted: true },
  '2026-12-25': { name: '聖誕節', key: 'christmas', gazetted: true },
  '2026-12-26': { name: '聖誕節後第一個周日', key: 'christmas', gazetted: true },

  // 2027 年香港公眾假期（憲報）及部分傳統／重要節日
  '2027-01-01': { name: '元旦', key: 'new_year', gazetted: true },
  '2027-02-05': { name: '歲晚團年', key: 'cny_eve', gazetted: false },
  '2027-02-06': { name: '農曆年初一', key: 'cny', gazetted: true },
  '2027-02-07': { name: '農曆年初二', key: 'cny', gazetted: false },
  '2027-02-08': { name: '農曆年初三', key: 'cny', gazetted: true },
  '2027-02-09': { name: '農曆年初四', key: 'cny', gazetted: true },
  '2027-02-14': { name: '情人節', key: 'valentines', gazetted: false },
  '2027-03-26': { name: '耶穌受難節', key: 'easter', gazetted: true },
  '2027-03-27': { name: '耶穌受難節翌日', key: 'easter', gazetted: true },
  '2027-03-29': { name: '復活節星期一', key: 'easter', gazetted: true },
  '2027-04-05': { name: '清明節', key: 'ching_ming', gazetted: true },
  '2027-05-01': { name: '勞動節', key: 'labour_day', gazetted: true },
  '2027-05-13': { name: '佛誕', key: 'buddha', gazetted: true },
  '2027-06-09': { name: '端午節', key: 'tuen_ng', gazetted: true },
  '2027-07-01': { name: '香港回歸紀念日', key: 'hksar_day', gazetted: true },
  '2027-09-15': { name: '中秋節', key: 'mid_autumn', gazetted: false },
  '2027-09-16': { name: '中秋節翌日', key: 'mid_autumn', gazetted: true },
  '2027-10-01': { name: '國慶日', key: 'national_day', gazetted: true },
  '2027-10-08': { name: '重陽節', key: 'chung_yeung', gazetted: true },
  '2027-12-25': { name: '聖誕節', key: 'christmas', gazetted: true },
  '2027-12-27': { name: '聖誕節後第一個周日', key: 'christmas', gazetted: true }
};

/**
 * 2026–2027 年二十四節氣後備日期對照（當離線未能載入開源農曆庫時作備援）
 */
window.SOLAR_TERMS_FALLBACK = {
  // 2026
  '2026-01-05': '小寒', '2026-01-20': '大寒', '2026-02-04': '立春', '2026-02-18': '雨水',
  '2026-03-05': '驚蟄', '2026-03-20': '春分', '2026-04-05': '清明', '2026-04-20': '穀雨',
  '2026-05-05': '立夏', '2026-05-21': '小滿', '2026-06-05': '芒種', '2026-06-21': '夏至',
  '2026-07-07': '小暑', '2026-07-23': '大暑', '2026-08-07': '立秋', '2026-08-23': '處暑',
  '2026-09-07': '白露', '2026-09-23': '秋分', '2026-10-08': '寒露', '2026-10-23': '霜降',
  '2026-11-07': '立冬', '2026-11-22': '小雪', '2026-12-07': '大雪', '2026-12-22': '冬至',
  // 2027
  '2027-01-05': '小寒', '2027-01-20': '大寒', '2027-02-04': '立春', '2027-02-19': '雨水',
  '2027-03-06': '驚蟄', '2027-03-21': '春分', '2027-04-05': '清明', '2027-04-20': '穀雨',
  '2027-05-06': '立夏', '2027-05-21': '小滿', '2027-06-06': '芒種', '2027-06-21': '夏至',
  '2027-07-07': '小暑', '2027-07-23': '大暑', '2027-08-08': '立秋', '2027-08-23': '處暑',
  '2027-09-08': '白露', '2027-09-23': '秋分', '2027-10-08': '寒露', '2027-10-24': '霜降',
  '2027-11-07': '立冬', '2027-11-22': '小雪', '2027-12-07': '大雪', '2027-12-22': '冬至'
};
