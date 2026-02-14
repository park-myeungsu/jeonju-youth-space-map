import KakaoMapView from "./features/map/KakaoMapView";

function App() {
  const defaultCenter = {
    lat: 35.8242,
    lng: 127.1480,
  };

  return <KakaoMapView center={defaultCenter} />;
}

export default App;