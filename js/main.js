import { ParticleSystem } from './ParticleSystem.js';
import { LogManager } from './LogManager.js';
import { PoseDetector } from './PoseDetector.js';

/**
 * 애플리케이션의 메인 진입점 및 이벤트 컨트롤러
 */
document.addEventListener('DOMContentLoaded', () => {
    // 시스템 초기화
    const particleSystem = new ParticleSystem('particleCanvas');
    const logManager = new LogManager('logList');

    // DOM 요소 캐싱
    const inputEl = document.getElementById('prayerInput');
    const btnEl = document.getElementById('prayButton');
    const pulseOverlay = document.getElementById('pulseOverlay');

    /**
     * 메인 트리거 함수: "기도하기"
     */
    const triggerPrayer = (text = '', startX = null, startY = null, isExplosion = false) => {
        if (!text) text = inputEl.value.trim();

        // 1. 화면 중앙 하단(입력창 부근)을 발생 기준점으로 잡기
        if (startX === null || startY === null) {
            const rect = inputEl.getBoundingClientRect();
            // 화면 정중앙에서 약간 하단
            startX = window.innerWidth / 2;
            startY = rect.top - 50;
        }

        // 2. 이모지 살포!
        particleSystem.spawnParticles(startX, startY, isExplosion);

        // 3. 배경 레이어 Pulse(반짝임) 효과
        pulseOverlay.classList.remove('active');
        // 브라우저 리플로우 유도하여 애니메이션 재시작
        void pulseOverlay.offsetWidth;
        pulseOverlay.classList.add('active');

        // 일정 시간 후 Pulse 효과 비활성화
        setTimeout(() => {
            pulseOverlay.classList.remove('active');
        }, 150);

        // 4. 기도 로그 업데이트 및 UI 초기화
        if (text) {
            logManager.addLog(text);
        }

        inputEl.value = '';
        inputEl.focus(); // 연속 입력 편의를 위해 포커스 유지
    };

    // 이벤트 리스너 바인딩: 버튼 클릭
    btnEl.addEventListener('click', () => triggerPrayer());

    // 이벤트 리스너 바인딩: Enter 키 입력
    inputEl.addEventListener('keydown', (e) => {
        // 조합 문자(한글 등) 작성 중 발생을 방지하기 위한 isComposing 체크
        if (e.key === 'Enter' && !e.isComposing) {
            triggerPrayer();
        }
    });

    // Ambient 효과: 마우스 클릭 시 해당 위치에서 1~2개 소량의 이모지 튀어나오도록 (추가 상호작용)
    window.addEventListener('click', (e) => {
        // 입력창이나 버튼을 누른 경우는 메인 트리거가 작동하므로 제외
        if (e.target.closest('.input-container') || e.target.closest('#webcamVideo')) return;

        // 기존 spawnParticles는 여러개를 생성하므로, 소량 생성을 위해 잠시 Config 덮어쓰거나 수동호출.
        // 현재는 ParticleSystem 구조상 Config 범위 내에서 랜덤 생성됨.
        particleSystem.spawnParticles(e.clientX, e.clientY, false);
    });

    /**
     * 카메라 인식(PoseDetector) 콜백
     * 정규화된(0~1) 좌표를 바탕으로 화면 내 픽셀 위치로 환산하여 호출
     */
    const onCameraPrayerDetected = (normX, normY) => {
        const px = normX * window.innerWidth;
        const py = normY * window.innerHeight;

        // 카메라 감지 시 폭발 효과 적용 및 기본 텍스트 전달
        triggerPrayer("[카메라] 합장 기도가 인식되었습니다.", px, py, true);
    };

    // AI 제스처 감지기 시스템 기동 (비디오, 상태 박스, 디버그 캔버스, 디버그 텍스트, 콜백)
    const poseDetector = new PoseDetector('webcamVideo', 'cameraStatus', 'debugCanvas', 'debugText', onCameraPrayerDetected);

    console.log("Prayer Rain V2: 초기화 완료.");
});
