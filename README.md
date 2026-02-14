# Jeonju Youth Space Map (전주 청년공간 지도)

전주시 내 청년공간 정보를 지도 기반으로 제공하고,  
사용자 위치 기준으로 가장 가까운 공간을 추천하는 웹 프로젝트입니다.

---

## 📌 주요 기능

### 1. 청년공간 마커 표시
- 전주 청년공간 데이터(JSON)를 기반으로 지도에 마커가 표시됩니다.

### 2. 마커 클릭 인터랙션
- 마커 클릭 시 하단 Bottom Sheet에 공간 정보가 표시됩니다.

### 3. 상세보기 모달 UI
- “자세히 보기” 버튼 클릭 시 이미지 + 상세 정보를 모달로 확인할 수 있습니다.

### 4. 운영시간 기반 활성/비활성 표시
- 현재 시간 기준 운영 중인 공간은 파란색 마커  
- 운영 종료 공간은 회색 마커로 구분됩니다.

### 5. 내 위치 기반 경로 안내
- 브라우저 위치 권한을 통해 현재 위치를 받아옵니다.
- 가장 가까운 공간 추천 및 경로 표시 기능 제공
  - 직선 경로 모드 (오프라인 가능)
  - OSRM 도로 경로 모드 (인터넷 필요)

### 6. 이미지 슬라이더 지원
- 공간 상세 모달에서 여러 이미지를 좌/우 버튼으로 넘길 수 있습니다.

---

## 🛠 기술 스택

- **Frontend**: React + Vite
- **Map API**: Leaflet + OpenStreetMap
- **Routing**: OSRM Public API (optional)
- **Date Handling**: dayjs

---

## 📂 프로젝트 구조
src/
├── data/
│ └── spaces.json # 청년공간 데이터
│
├── utils.js # 거리 계산 + 운영시간 판별
├── App.jsx # 메인 지도 UI
├── styles.css # BottomSheet + Modal + Slider 스타일
└── main.jsx

---

## 📑 데이터 포맷 예시

```json
{
  "id": "space-001",
  "name": "전주 청년공간 A",
  "lat": 35.8162,
  "lng": 127.1481,
  "address": "전주시 ...",
  "images": ["url1", "url2"],
  "hours": {
    "mon": [{"start":"10:00","end":"18:00"}],
    "sun": [{"closed": true}]
  }
}
```

---

🚀 실행 방법
1. 패키지 설치
npm install

2. 개발 서버 실행
npm run dev

3. 브라우저 접속
http://localhost:5173

---

📌 향후 개선 예정

모바일 Bottom Sheet 드래그 지원

공간 카테고리 필터 기능

데이터 자동 수집 및 DB 연동

Kakao Map 기반 길찾기 최적화