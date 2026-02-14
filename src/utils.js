import dayjs from "dayjs";

export function haversineMeters(aLat, aLng, bLat, bLng) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const x =
    s1 * s1 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * (s2 * s2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return R * c;
}

export function formatMeters(m) {
  if (m < 1000) return `${Math.round(m)}m`;
  return `${(m / 1000).toFixed(2)}km`;
}

const weekdayKey = ["sun","mon","tue","wed","thu","fri","sat"];

export function isOpenNow(space, now = dayjs()) {
  const key = weekdayKey[now.day()];
  const rules = space.hours?.[key];
  if (!rules || rules.length === 0) return true; // 데이터 없으면 “열림” 처리(원하면 false로 바꿔도 됨)

  // rules 중 하나라도 open 구간이면 open
  const hhmm = now.format("HH:mm");

  for (const r of rules) {
    if (r.closed) continue;
    if (r.start && r.end) {
      if (r.start <= hhmm && hhmm <= r.end) return true;
    }
  }
  return false;
}

export function hoursText(space) {
  const h = space.hours || {};
  const order = ["mon","tue","wed","thu","fri","sat","sun"];
  const label = { mon:"월",tue:"화",wed:"수",thu:"목",fri:"금",sat:"토",sun:"일" };

  return order.map((k) => {
    const rules = h[k];
    if (!rules || rules.length === 0) return `${label[k]}: 정보 없음`;
    const parts = rules.map((r) => r.closed ? "휴무" : `${r.start}~${r.end}`);
    return `${label[k]}: ${parts.join(", ")}`;
  }).join(" / ");
}
