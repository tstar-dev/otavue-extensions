/** Korean episode labels and timestamps found on the raw-reader sites. */
function koreanChapterNumber(title) {
  var match = /(\d+(?:\.\d+)?)\s*화(?:\s|$|[.:：])/u.exec(String(title || ''));
  return match ? Number(match[1]) : null;
}

function koreanDate(value, now) {
  var text = String(value || '').trim();
  var date = /^(\d{4})[.\/-]\s*(\d{1,2})[.\/-]\s*(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?/.exec(text);
  if (date) {
    var day = new Date(Date.UTC(+date[1], +date[2] - 1, +date[3]));
    if (day.getUTCMonth() !== +date[2] - 1 || day.getUTCDate() !== +date[3]) return null;
    if (!date[4]) return day.toISOString();
    if (+date[4] > 23 || +date[5] > 59) return null;
    return new Date(day.getTime() + (+date[4] - 9) * 3600000 + +date[5] * 60000).toISOString();
  }
  var ago = /^(\d+)\s*(분|시간|일|주)\s*전$/.exec(text);
  var unit = { '분': 60000, '시간': 3600000, '일': 86400000, '주': 604800000 };
  return ago ? new Date((now == null ? Date.now() : now) - Number(ago[1]) * unit[ago[2]]).toISOString() : null;
}
