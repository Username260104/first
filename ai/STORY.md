# Prayer Rain 작업 스토리 (STORY)

## 2026-03-08
### 변경 이력
- **[Init]**: `/Users/kimjeongjae/Desktop/first/` 디렉토리에 프로젝트 뼈대 구성 완료.
- **[UI/UX]**: `index.html`, `css/styles.css` 를 통해 다크모드 + Glassmorphism UI 와 배경 Pulse 키프레임 효과 적용 완료.
- **[Core]**: Canvas 2D 기반 `Particle.js`와 `ParticleSystem.js`를 개발하여 최대 100개 파티클의 60fps 애니메이션을 부드럽게 유지하도록 구현.
- **[Convention]**: `Config.js`로 모든 매직 넘버를 추상화하였으며, 한국어 자연어 주석 규칙을 철저히 준수하여 코드를 작성.

### 변경 이력 (V2 - 카메라 제스처 인식 추가)
- **[Feature - AI]**: `@mediapipe/hands` 라이브러리를 시스템에 편입시키고 `PoseDetector.js`를 개발. 손목과 중지가 맞닿는(거리 계산) '합장'을 감지하면 자동 트리거가 작동하도록 구현 완료.
- **[UX/UI]**: `camera.css`를 추가하여 웹캠의 영상을 우측 상단 거울 모드(좌우 반전)로 배치하고 로딩 상태를 직관적으로 제공. 성능 향상을 위해 MediaPipe의 `modelComplexity`를 최적화.
- **[Effect]**: 기도 제스처 성공 시, 이모지가 단순히 무작위 속도로 흩날리던 기존 방식을 개선하여 방사형으로 강력하게 발산되는 **폭발 파티클 이펙트**로 상향(`spawnParticles` 메서드).

### 변경 이력 (V2.1 - 핫픽스)
- **[Debugging]**: `PoseDetector.js` 내부에 손 랜드마크 렌더링(Drawing Utils) 및 실시간 유클리디안 거리값(`wristDist`, `middleTipDist`)을 출력하는 디버깅 유저 인터페이스를 화면 우측에 추가.
- **[Hotfix]**: 사람마다 손의 크기나 화면에서 떨어져있는 거리가 다름을 고려하여 가혹하게 낮았던 `HAND_DISTANCE_THRESHOLD` 매직 넘버를 기존 0.12에서 **0.25** 로 대폭 상향하는 밸런스 패치 적용.
