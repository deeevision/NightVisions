
// js/config/routeConfig.js - 노선 설정
export const ROUTE_COLORS = {
    'N13': { 
        up: '#FF0000', 
        down: '#FF6B6B',
        name: 'N13',
        description: '도봉산역 ~ 온수역'
    },
    'N16': { 
        up: '#00CED1', 
        down: '#87CEEB',
        name: 'N16',
        description: '강북 ~ 강남'
    },
    'N26': { 
        up: '#0066CC', 
        down: '#6699FF',
        name: 'N26',
        description: '강동 ~ 강서'
    },
    'N30': { 
        up: '#228B22', 
        down: '#90EE90',
        name: 'N30',
        description: '강북 순환'
    },
    'N37': { 
        up: '#FFD700', 
        down: '#FFFF99',
        name: 'N37',
        description: '진관차고지 ~ 복정역'
    },
    'N61': { 
        up: '#9370DB', 
        down: '#DDA0DD',
        name: 'N61',
        description: '양천 ~ 노원'
    },
    'N62': { 
        up: '#20B2AA', 
        down: '#98D8C8',
        name: 'N62',
        description: '강남 순환'
    },
    'N65': { 
        up: '#FF8C00', 
        down: '#FFD700',
        name: 'N65',
        description: '서초 ~ 강북'
    }
    // default 제거 - 명시적으로 정의되지 않은 노선은 동적으로 색상 생성
};

export const ROUTE_DIRECTION_RULES = {
    'N37': { upMaxSequence: 55 },
    'N13': { upMaxSequence: 50 },
    'N16': { upMaxSequence: 50 },
    'N26': { upMaxSequence: 50 },
    'N30': { upMaxSequence: 50 },
    'N61': { upMaxSequence: 50 },
    'N62': { upMaxSequence: 50 },
    'N65': { upMaxSequence: 50 }
};

// 주요 정류소 좌표 매핑
export const STATION_COORDINATES = {
    // N37 노선 주요 정류소
    '24503': { name: '복정역', x: 127.1276, y: 37.4699 },
    '24015': { name: '장지역', x: 127.1261, y: 37.4790 },
    '24013': { name: '문정법조단지', x: 127.1247, y: 37.4821 },
    '23284': { name: '강남역', x: 127.0276, y: 37.4982 },
    '23014': { name: '논현역', x: 127.0276, y: 37.5137 },
    '22822': { name: '신사역', x: 127.0207, y: 37.5153 },
    '01154': { name: '시청역', x: 126.9772, y: 37.5661 },
    '12470': { name: '진관차고지', x: 126.9217, y: 37.6470 },
    '12469': { name: '진관차고지(하행)', x: 126.9217, y: 37.6470 },
    
    // N13 노선 주요 정류소
    '11020': { name: '노원역', x: 127.0611, y: 37.6552 },
    '11021': { name: '상계역', x: 127.0730, y: 37.6396 },
    '11022': { name: '도봉산역', x: 127.0465, y: 37.6894 },
    
    // N16 노선 주요 정류소
    '13001': { name: '북한산우이역', x: 127.0127, y: 37.6633 },
    '13002': { name: '수유역', x: 127.0254, y: 37.6377 },
    
    // N26 노선 주요 정류소
    '15001': { name: '강동역', x: 127.1328, y: 37.5356 },
    '15002': { name: '천호역', x: 127.1235, y: 37.5387 },
    
    // N30 노선 주요 정류소
    '17001': { name: '당산역', x: 126.9026, y: 37.5338 },
    '17002': { name: '영등포역', x: 126.9075, y: 37.5156 }
};

// 노선별 기본 좌표 (좌표가 없는 정류소용)
export const ROUTE_BASE_COORDS = {
    'N37': { x: 127.0500, y: 37.5500 },
    'N13': { x: 127.0500, y: 37.6000 },
    'N16': { x: 126.9500, y: 37.5500 },
    'N26': { x: 127.1000, y: 37.5000 },
    'N30': { x: 126.9000, y: 37.6000 },
    'N61': { x: 126.8500, y: 37.5000 },
    'N62': { x: 127.1500, y: 37.4500 },
    'N65': { x: 126.9500, y: 37.4500 }
};