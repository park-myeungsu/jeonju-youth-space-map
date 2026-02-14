import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import dayjs from "dayjs";

import spaces from "./data/spaces.json";
import {
  haversineMeters,
  formatMeters,
  isOpenNow,
  hoursText,
} from "./utils.js";

/* Leaflet 기본 아이콘 경로 문제 해결 */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* 마커 색상 SVG */
function makePin(color = "#2563eb") {
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
      <path d="M16 41c7-10 14-16 14-25C30 7.7 23.7 1 16 1S2 7.7 2 16c0 9 7 15 14 25z"
        fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="16" r="6" fill="white"/>
    </svg>
  `);

  return new L.Icon({
    iconUrl: `data:image/svg+xml,${svg}`,
    iconSize: [32, 42],
    iconAnchor: [16, 41],
    popupAnchor: [0, -36],
    shadowUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    shadowSize: [41, 41],
    shadowAnchor: [13, 41],
  });
}

const iconActive = makePin("#2563eb");
const iconInactive = makePin("#9ca3af");
const iconMe = makePin("#16a34a");

/* 지도 자동 확대 */
function FitToRoute({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length < 2) return;

    const bounds = L.latLngBounds(points.map(([lat, lng]) => [lat, lng]));
    map.fitBounds(bounds.pad(0.2));
  }, [points, map]);

  return null;
}

/* OSRM 라우팅 */
async function fetchOsrmRoute(from, to) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("OSRM route fetch failed");

  const json = await res.json();
  const coords = json.routes?.[0]?.geometry?.coordinates;
  if (!coords) throw new Error("No route coords");

  return coords.map(([lng, lat]) => [lat, lng]);
}

export default function App() {
  const [now, setNow] = useState(dayjs());

  const [myPos, setMyPos] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const [detailOpen, setDetailOpen] = useState(false);

  /* 슬라이더 이미지 인덱스 */
  const [imgIndex, setImgIndex] = useState(0);

  const [routePoints, setRoutePoints] = useState(null);
  const [routeMode, setRouteMode] = useState("line");
  const [routeError, setRouteError] = useState(null);

  /* 시간 갱신 */
  useEffect(() => {
    const t = setInterval(() => setNow(dayjs()), 30000);
    return () => clearInterval(t);
  }, []);

  /* 공간 데이터 확장 */
  const enrichedSpaces = useMemo(() => {
    return spaces.map((s) => {
      const open = isOpenNow(s, now);

      let dist = null;
      if (myPos) {
        dist = haversineMeters(myPos.lat, myPos.lng, s.lat, s.lng);
      }

      return { ...s, open, dist };
    });
  }, [now, myPos]);

  const selected = useMemo(() => {
    return enrichedSpaces.find((s) => s.id === selectedId) || null;
  }, [enrichedSpaces, selectedId]);

  /* 가장 가까운 공간 */
  const nearest = useMemo(() => {
    if (!myPos) return null;

    return enrichedSpaces
      .filter((s) => typeof s.dist === "number")
      .sort((a, b) => a.dist - b.dist)[0];
  }, [enrichedSpaces, myPos]);

  /* 위치 요청 */
  function requestLocation() {
    setRouteError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        setRouteError("위치 획득 실패: " + err.message);
      }
    );
  }

  /* 경로 생성 */
  async function makeRouteTo(space) {
    if (!myPos || !space) return;

    const from = [myPos.lat, myPos.lng];
    const to = [space.lat, space.lng];

    try {
      if (routeMode === "osrm") {
        const pts = await fetchOsrmRoute(from, to);
        setRoutePoints(pts);
      } else {
        setRoutePoints([from, to]);
      }
    } catch (e) {
      setRouteError("경로 생성 실패: " + e.message);
      setRoutePoints([from, to]);
    }
  }

  /* 가장 가까운 경로 */
  async function routeNearest() {
    if (!myPos) {
      requestLocation();
      return;
    }

    if (!nearest) return;

    setSelectedId(nearest.id);
    await makeRouteTo(nearest);
  }

  /* 외부 길찾기 */
  function openExternalDirections(space) {
    if (!myPos || !space) return;

    const url = `https://www.google.com/maps/dir/?api=1&origin=${myPos.lat},${myPos.lng}&destination=${space.lat},${space.lng}`;

    window.open(url, "_blank");
  }

  /* 슬라이더 이전 */
  function prevImage() {
    if (!selected?.images) return;

    setImgIndex((prev) =>
      prev === 0 ? selected.images.length - 1 : prev - 1
    );
  }

  /* 슬라이더 다음 */
  function nextImage() {
    if (!selected?.images) return;

    setImgIndex((prev) =>
      prev === selected.images.length - 1 ? 0 : prev + 1
    );
  }

  return (
    <div className="app">
      {/* 상단바 */}
      <header className="topbar">
        <div>
          <div className="title">전주 청년공간 지도</div>
          <div className="subtitle">
            현재 시각: {now.format("YYYY-MM-DD (ddd) HH:mm")}
          </div>
        </div>

        <div className="actions">
          <button onClick={requestLocation}>내 위치 요청</button>
          <button onClick={routeNearest} className="primary">
            가장 가까운 경로
          </button>

          <select
            value={routeMode}
            onChange={(e) => setRouteMode(e.target.value)}
          >
            <option value="line">직선 경로</option>
            <option value="osrm">도로 경로(OSRM)</option>
          </select>
        </div>
      </header>

      {routeError && <div className="banner">{routeError}</div>}

      {/* 지도 */}
      <div className="mapWrap">
        <MapContainer center={[35.815, 127.15]} zoom={14}>
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {myPos && (
            <Marker position={[myPos.lat, myPos.lng]} icon={iconMe}>
              <Popup>내 위치</Popup>
            </Marker>
          )}

          {enrichedSpaces.map((s) => (
            <Marker
              key={s.id}
              position={[s.lat, s.lng]}
              icon={s.open ? iconActive : iconInactive}
              eventHandlers={{
                click: () => {
                  setSelectedId(s.id);
                  setRoutePoints(null);
                },
              }}
            >
              <Popup>
                <b>{s.name}</b>
                <br />
                {s.open ? "이용 가능" : "이용 불가"}
                <br />
                {myPos && s.dist != null && `거리: ${formatMeters(s.dist)}`}
              </Popup>
            </Marker>
          ))}

          {routePoints && (
            <>
              <Polyline positions={routePoints} />
              <FitToRoute points={routePoints} />
            </>
          )}
        </MapContainer>
      </div>

      {/* 하단 정보 패널 */}
      <div className={`bottomSheet ${selected ? "open" : ""}`}>
        {!selected ? (
          <div className="sheetEmpty">
            마커를 클릭하면 공간 정보가 표시됩니다.
          </div>
        ) : (
          <div className="sheetBody">
            <div className="sheetHeader">
              <div>
                <div className="sheetTitle">{selected.name}</div>
                <div className="sheetAddr">{selected.address}</div>
              </div>
              <button className="xbtn" onClick={() => setSelectedId(null)}>
                ×
              </button>
            </div>

            <div className="hours">{hoursText(selected)}</div>

            <div className="sheetButtons">
              <button
                onClick={() => {
                  setImgIndex(0);
                  setDetailOpen(true);
                }}
              >
                자세히 보기
              </button>

              <button
                onClick={() => makeRouteTo(selected)}
                className="primary"
              >
                내 위치 → 여기 경로
              </button>

              <button onClick={() => openExternalDirections(selected)}>
                외부 길찾기 열기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 모달 */}
      {detailOpen && selected && (
        <div
          className="modalOverlay"
          onMouseDown={() => setDetailOpen(false)}
        >
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <div className="modalTitle">{selected.name}</div>
              <button className="xbtn" onClick={() => setDetailOpen(false)}>
                ×
              </button>
            </div>

            <div className="modalContent">
              {/* 이미지 슬라이더 */}
              <div className="slider">
                {selected.images && selected.images.length > 0 ? (
                  <>
                    <img
                      src={selected.images[imgIndex]}
                      alt="공간 이미지"
                    />

                    {selected.images.length > 1 && (
                      <>
                        <button
                          className="slideBtn left"
                          onClick={prevImage}
                        >
                          ‹
                        </button>
                        <button
                          className="slideBtn right"
                          onClick={nextImage}
                        >
                          ›
                        </button>
                      </>
                    )}

                    <div className="indicator">
                      {imgIndex + 1} / {selected.images.length}
                    </div>
                  </>
                ) : (
                  <div className="imgPlaceholder">이미지 없음</div>
                )}
              </div>

              {/* 정보 */}
              <div className="modalInfo">
                <div>
                  <b>주소:</b> {selected.address}
                </div>
                {selected.phone && (
                  <div>
                    <b>전화:</b> {selected.phone}
                  </div>
                )}
                {selected.url && (
                  <div>
                    <b>링크:</b>{" "}
                    <a href={selected.url} target="_blank">
                      {selected.url}
                    </a>
                  </div>
                )}
                <div style={{ marginTop: 10 }}>
                  <b>운영시간:</b>
                  <br />
                  {hoursText(selected)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
