// 기도 웹 (Prayer Rain) 전역 환경 설정 및 상수 파일

export const Config = {
    // 1. 파티클 이모지 설정
    // 기본은 🙏 이며 다양한 이모지를 혼합
    EMOJIS: ['🙏', '✨', '⭐', '💫'],

    // 1회 기도 트리거 시 생성되는 이모지 수의 최소, 최대 개수
    PARTICLE_COUNT_MIN: 5,
    PARTICLE_COUNT_MAX: 15,

    // 이모지 사이즈 제어 (픽셀 단위)
    PARTICLE_SIZE_MIN: 24,
    PARTICLE_SIZE_MAX: 72,

    // 파티클의 수명 범위 (밀리초 단위: 3초 ~ 6초)
    PARTICLE_LIFESPAN_MIN: 3000,
    PARTICLE_LIFESPAN_MAX: 6000,

    // 화면 내에 한 번에 존재할 수 있는 최대 이모지 개수 (V2 폭발 위해 상향)
    MAX_PARTICLES: 150,

    // 2. 로그 설정
    // 화면에 누적되어 보여질 최대 기도 로그 개수
    MAX_LOGS: 5,

    // 3. 카메라 및 제스처 인식 (V2 신규 설정)
    // 두 손목과 중지 끝 사이 거리가 이 값 이하일 때 합장으로 간주 (정규화된 좌표 기준, 0~1)
    // 기존 0.12에서 0.25로 상향 조정 (사용자 접근성 향상)
    HAND_DISTANCE_THRESHOLD: 0.25,

    // 합장 자세를 이 시간(ms)만큼 유지해야 진짜 기도로 판정 (오작동 방지용)
    POSE_START_DELAY: 500,

    // 기도가 한 번 발동된 후 재발동 되기까지의 쿨타임(ms)
    TRIGGER_COOLDOWN: 2000
};
