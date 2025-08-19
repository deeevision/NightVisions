# README.md

# 서울 심야버스 시간대별 승하차 인원 지도 📍🚌

서울시 심야버스의 시간대별 승하차 인원을 시각화하는 대화형 웹 지도 애플리케이션입니다.

## 🌟 주요 기능

### 📊 데이터 시각화
- **시간대별 승하차 데이터**: 0시부터 5시까지 시간대별 승하차 인원 표시
- **동적 마커**: 승하차 인원에 따라 크기와 색상이 변하는 마커
- **노선 표시**: 상행/하행 구분된 노선 폴리라인
- **히트맵 지원**: 승하차 밀도를 시각화 (예정)

### 🎮 대화형 컨트롤
- **시간대 선택**: 슬라이더와 버튼으로 시간대 변경
- **노선 필터링**: 개별 노선 표시/숨김, 방향별 필터
- **표시 모드**: 마커 크기 표시, 숨김 등 다양한 표시 옵션
- **정보 패널**: 노선별 통계 및 실시간 현황

### 📱 반응형 디자인
- 데스크톱, 태블릿, 모바일 지원
- 다크 모드 지원
- 터치 디바이스 최적화

## 🚀 시작하기

### 필요 환경
- 최신 웹 브라우저 (Chrome, Firefox, Safari, Edge)
- 인터넷 연결 (Tmap API 사용)

### 설치 방법

1. **저장소 클론**
```bash
git clone https://github.com/your-username/seoul-night-bus-map.git
cd seoul-night-bus-map
```

2. **의존성 설치** (선택사항 - 개발 도구용)
```bash
npm install
```

3. **웹 서버 실행**
   - 간단한 방법: VS Code의 Live Server 확장 사용
   - Python 사용:
   ```bash
   python -m http.server 8000
   ```
   - Node.js 사용:
   ```bash
   npx http-server
   ```

4. **브라우저에서 열기**
   - http://localhost:8000 접속

## 📂 프로젝트 구조

```
seoul-night-bus-map/
├── index.html                 # 메인 HTML
├── css/
│   ├── main.css              # 기본 스타일
│   ├── components.css        # 컴포넌트 스타일
│   └── responsive.css        # 반응형 스타일
├── js/
│   ├── app.js               # 메인 애플리케이션
│   ├── config/              # 설정 파일
│   │   ├── constants.js
│   │   ├── mapConfig.js
│   │   └── routeConfig.js
│   ├── core/                # 핵심 기능
│   │   ├── MapManager.js
│   │   ├── DataLoader.js
│   │   └── EventBus.js
│   ├── components/          # UI 컴포넌트
│   │   ├── ControlPanel.js
│   │   ├── InfoPanel.js
│   │   └── Legend.js
│   ├── services/            # 서비스 레이어
│   │   ├── MarkerService.js
│   │   └── RouteService.js
│   └── utils/               # 유틸리티
│       ├── colors.js
│       ├── formatters.js
│       └── dataParser.js
└── assets/
    └── data/
        └── sample-data.json
```

## 🎯 사용 방법

### 데이터 로드
1. **Excel 파일 업로드**: 파일 선택 버튼으로 Excel 파일 업로드
2. **샘플 데이터**: 샘플 데이터 버튼으로 테스트 데이터 로드

### Excel 파일 형식

#### 형식 1: 정류소 마스터 데이터
| 노선명 | 정류소명 | ARS_ID | 순번 | X좌표 | Y좌표 |
|--------|----------|--------|------|-------|-------|
| N37    | 강남역   | 23284  | 20   | 127.0276 | 37.4982 |

#### 형식 2: 시간대별 승하차 데이터
| 노선명 | 역명 | 00시승차총승객수 | 00시하차총승객수 | ... |
|--------|------|------------------|------------------|-----|
| N37    | 강남역 | 1200           | 200              | ... |

### 컨트롤 사용법
- **시간대 변경**: 슬라이더 드래그 또는 시간 버튼 클릭
- **노선 필터**: 노선별 표시/숨김 버튼 사용
- **방향 필터**: 상행/하행/전체 버튼 선택
- **정류소 정보**: 마커 클릭으로 상세 정보 확인

## 🛠️ 기술 스택

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **지도 API**: Tmap API v2
- **데이터 처리**: XLSX.js
- **모듈 시스템**: ES6 Modules
- **스타일링**: CSS Grid, Flexbox, CSS Variables

## 📋 지원 노선

- N13: 도봉산역 ~ 온수역
- N16: 강북 ~ 강남
- N26: 강동 ~ 강서
- N30: 강북 순환
- N37: 진관차고지 ~ 복정역
- N61: 양천 ~ 노원
- N62: 강남 순환
- N65: 서초 ~ 강북

## 🔧 설정 변경

### Tmap API 키 변경
`js/config/constants.js` 파일에서:
```javascript
TMAP_API_KEY: 'your-api-key-here'
```

### 노선 색상 변경
`js/config/routeConfig.js` 파일에서:
```javascript
ROUTE_COLORS: {
    'N37': { up: '#FFD700', down: '#FFFF99' }
}
```

## 🐛 문제 해결

### 지도가 표시되지 않는 경우
- 인터넷 연결 확인
- Tmap API 키 유효성 확인
- 브라우저 콘솔에서 에러 메시지 확인

### Excel 파일 로드 실패
- 파일 형식이 .xlsx 또는 .xls인지 확인
- 필수 컬럼이 있는지 확인
- 파일 크기가 너무 크지 않은지 확인 (10MB 이하 권장)

## 📝 라이선스

MIT License

## 👥 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 문의

프로젝트 관련 문의사항은 Issues 탭을 이용해주세요.

---
