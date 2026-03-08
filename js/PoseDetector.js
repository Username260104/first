import { Config } from './Config.js';

/**
 * MediaPipe Hands를 이용하여 웹캠 스트림에서 두 손의 랜드마크를 추출하고,
 * '합장(기도 모양)' 제스처를 감지하여 이벤트를 발생시키는 클래스입니다.
 */
export class PoseDetector {
    constructor(videoElementId, statusElementId, debugCanvasId, debugTextId, onPrayerDetectedCb) {
        this.videoElement = document.getElementById(videoElementId);
        this.statusElement = document.getElementById(statusElementId);
        this.debugCanvas = document.getElementById(debugCanvasId);
        this.debugCtx = this.debugCanvas.getContext('2d');
        this.debugTextParams = document.getElementById(debugTextId);
        this.onPrayerDetected = onPrayerDetectedCb;

        // 디버그 캔버스 해상도 맞추기 (카메라 비율과 동기화)
        this.debugCanvas.width = 640;
        this.debugCanvas.height = 480;

        // 제스처 감지 상태 추적용 변수
        this.isPraying = false;
        this.prayStartTime = 0;
        this.lastTriggerTime = 0;

        // MediaPipe Hands 초기화
        this.initHandsModel();
    }

    initHandsModel() {
        if (!window.Hands || !window.Camera) {
            this.statusElement.textContent = "MediaPipe 로드 실패. 패키지를 확인하세요.";
            return;
        }

        this.hands = new window.Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });

        this.hands.setOptions({
            maxNumHands: 2, // 두 손 모두 인식 필수
            modelComplexity: 1, // 0: 빠름, 1: 정확, 2: 매우 정확
            minDetectionConfidence: 0.5, // 검출 임계값을 조금 더 낮춰 인식률 상향
            minTrackingConfidence: 0.5
        });

        this.hands.onResults(this.onResults.bind(this));

        // 웹캠 카메라 인스턴스 시작
        this.camera = new window.Camera(this.videoElement, {
            onFrame: async () => {
                await this.hands.send({ image: this.videoElement });
            },
            width: 640,
            height: 480
        });

        this.camera.start()
            .then(() => {
                this.statusElement.classList.add('hidden'); // 로딩 UI 숨김
            })
            .catch((err) => {
                console.error("카메라 시작 실패:", err);
                this.statusElement.textContent = "카메라 접근 권한이 없거나 지원되지 않습니다.";
            });
    }

    /**
     * 프레임별 처리 콜백: 두 손이 겹쳤는지(합장) 확인
     */
    onResults(results) {
        const currentTime = performance.now();

        // 1. 디버그 캔버스 클리어 및 뼈대 그리기
        this.debugCtx.clearRect(0, 0, this.debugCanvas.width, this.debugCanvas.height);

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            for (const landmarks of results.multiHandLandmarks) {
                // drawing_utils 스크립트를 통해 스켈레톤 라인 드로잉
                window.drawConnectors(this.debugCtx, landmarks, window.HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
                window.drawLandmarks(this.debugCtx, landmarks, { color: '#FF0000', lineWidth: 1, radius: 2 });
            }
        }

        // 손이 검출되지 않았거나, 손이 1개만 검출되었을 경우
        if (!results.multiHandLandmarks || results.multiHandLandmarks.length < 2) {
            this.resetPrayerState();
            this.debugTextParams.textContent = `인식된 손: ${results.multiHandLandmarks ? results.multiHandLandmarks.length : 0}개\n합장을 위해 두 손을 모두 보이세요.`;
            return;
        }

        // 손가락 관절(랜드마크) 위치 데이터
        const hand1 = results.multiHandLandmarks[0];
        const hand2 = results.multiHandLandmarks[1];

        // 0번: Wrist(손목), 12번: Middle_Finger_Tip(중지 끝) 위치 비교
        const wristDist = this.calculateDistance(hand1[0], hand2[0]);
        const middleTipDist = this.calculateDistance(hand1[12], hand2[12]);

        // 두 손목과 두 중지 끝 사이가 설정된 임계값보다 가까우면 합장 자세로 판정
        const isCurrentlyPraying = (wristDist < Config.HAND_DISTANCE_THRESHOLD) &&
            (middleTipDist < Config.HAND_DISTANCE_THRESHOLD);

        // 디버깅 텍스트 실시간 갱신
        this.debugTextParams.textContent = `손목 간 거리: ${wristDist.toFixed(4)}\n중지 끝 거리: ${middleTipDist.toFixed(4)}\n임계값: ${Config.HAND_DISTANCE_THRESHOLD}\n합장 판정: ${isCurrentlyPraying ? "✅ TRUE" : "❌ FALSE"}\n유지 중인지: ${this.isPraying}`;

        if (isCurrentlyPraying) {
            if (!this.isPraying) {
                // 방금 합장이 시작됨
                this.isPraying = true;
                this.prayStartTime = currentTime;
            } else {
                // 이미 합장 중 -> 지속 시간 검증
                const duration = currentTime - this.prayStartTime;

                // 설정된 딜레이(예: 0.5초) 이상 유지되었고, 쿨타임이 지났다면 트리거 발동
                if (duration > Config.POSE_START_DELAY &&
                    (currentTime - this.lastTriggerTime > Config.TRIGGER_COOLDOWN)) {

                    this.lastTriggerTime = currentTime;

                    // 합장 중심 좌표 계산 (화면 스크린 좌표 비율로 변환)
                    const normalizedCenterX = (hand1[0].x + hand2[0].x) / 2;
                    const normalizedCenterY = (hand1[0].y + hand2[0].y) / 2;

                    // 콜백 호출하여 파티클 시스템에 전달
                    if (typeof this.onPrayerDetected === 'function') {
                        // 주의: 웹캠 화면이 거울 모드이므로 x축 반전 고려, 
                        // 하지만 main.js에서 파티클은 임의의 기준점(화면 중앙 등)에서 폭발시킬 수도 있으므로 일단 비율 정보 전달
                        this.onPrayerDetected(normalizedCenterX, normalizedCenterY);
                    }
                }
            }
        } else {
            // 손이 멀어졌음
            this.resetPrayerState();
        }
    }

    /**
     * 상태 초기화
     */
    resetPrayerState() {
        this.isPraying = false;
        this.prayStartTime = 0;
    }

    /**
     * 유클리디안 거리 연산 (2D x, y 랜드마크 기준)
     */
    calculateDistance(p1, p2) {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}
