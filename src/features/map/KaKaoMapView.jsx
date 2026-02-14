import { useEffect, useRef } from "react";
import { loadKakaoMap } from "../../shared/infra/loadKakaoMap";

export default function KakaoMapView({ center }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    async function initMap() {
      await loadKakaoMap();

      const container = mapRef.current;
      const options = {
        center: new window.kakao.maps.LatLng(center.lat, center.lng),
        level: 5,
      };

      mapInstance.current = new window.kakao.maps.Map(container, options);
    }

    initMap();
  }, [center]);

  return <div ref={mapRef} style={{ width: "100%", height: "100vh" }} />;
}
