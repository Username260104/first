# Prayer Rain 명세서 (SPEC)

## 1. 개요
"Prayer Rain"은 사용자가 웹캠 앞에서 양손을 모으거나(합장 제스처 인공지능 인식), 입력창에 기도를 작성할 때마다 기도 이모지(🙏 등)가 화면에 파티클로 폭발하듯 흩날리는 인터랙티브 웹(V2) 애플리케이션이다.

## 2. 파일 및 모듈 구조
- **`/index.html`**: 메인 DOM 구조, UI 영역, Canvas 렌더링 영역 및 MediaPipe 의존성 스크립트 로드, 카메라 비디오 객체 구성.
- **`/css/styles.css`**, **`/css/camera.css`**: 그라디언트 배경, Pulse 애니메이션 및 Glassmorphism UI, 캠 화면의 스타일링.
- **`/js/Config.js`**: 상수를 정의하는 전역 설정 파일.
- **`/js/PoseDetector.js`**: **[V2 신규]** MediaPipe Hands 기반 오프스크린 제스처 인식 콜백 모듈. 양손 랜드마크 사이의 절대거리를 계산하여 합장 자세를 추론.
- **`/js/Particle.js`**: 개별 이모지 파티클 동작(폭발/자연 낙하)과 생명 주기를 담당하는 클래스.
- **`/js/ParticleSystem.js`**: Canvas 기반 60fps 애니메이션 렌더링을 제어 및 최적화하는 매니저 클래스.
- **`/js/LogManager.js`**: 좌측 하단의 기도 텍스트 로그(최대 5개 제한 및 페이드아웃 애니메이션) 관리.
- **`/js/main.js`**: 시스템 초기화 및 DOM 이벤트/카메라 제스처 리스너를 구동하는 메인 진입점.

## 3. 핵심 규칙 (Constants/Config)
매직 넘버 하드코딩 금지 컨벤션에 따라 아래 항목들은 `Config.js`에서 통제한다.
- `EMOJIS`: ['🙏', '✨', '⭐', '💫']
- `PARTICLE_COUNT_MIN`: 5, `PARTICLE_COUNT_MAX`: 15
- `PARTICLE_SIZE_MIN`: 24, `PARTICLE_SIZE_MAX`: 72
- `PARTICLE_LIFESPAN_MIN`: 3000, `PARTICLE_LIFESPAN_MAX`: 6000
- `MAX_PARTICLES`: 150 (기존 100개에서 폭발 이펙트 강화를 위해 상향)
- `MAX_LOGS`: 5 (로그 누적 최대 개수)
- **[V2. 제스처 설정]** `HAND_DISTANCE_THRESHOLD`: 0.12, `POSE_START_DELAY`: 500(ms), `TRIGGER_COOLDOWN`: 2000(ms)

## 4. 확장성 및 유지보수
모든 비즈니스 로직과 UI 제어는 클래스 형태로 분리되어 있으며 `main.js`에 의존성을 주입(Composition)하는 방식으로 조립되어, 향후 사운드 효과 또는 웹소켓 멀티플레이 연동 등의 확장이 용이하다.
