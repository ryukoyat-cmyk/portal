module.exports = async function (req, res) {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()).replaceAll('-', '');
  try {
    const url = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo');
    url.search = new URLSearchParams({ Type: 'json', ATPT_OFCDC_SC_CODE: 'P10', SD_SCHUL_CODE: '8332185', MMEAL_SC_CODE: '2', MLSV_YMD: date });
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('NEIS unavailable');
    const data = await response.json();
    const row = data.mealServiceDietInfo?.find(part => part.row)?.row?.[0];
    if (!row && data.RESULT?.CODE !== 'INFO-200') throw new Error('Unexpected NEIS response');
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.status(200).json({ date, school: '전주초등학교', menu: row ? row.DDISH_NM.split(/<br\s*\/?\s*>/i).map(s => s.trim()).filter(Boolean) : [], calories: row?.CAL_INFO || '' });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: '급식 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.' });
  }
};
