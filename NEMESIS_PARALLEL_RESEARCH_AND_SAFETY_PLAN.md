# Ioniq 6 + NEMESIS 병행 조사 및 안전 실행 계획 (2026-12-03)

## 사용자 차량 기준
- Head unit software string: CEEV.KOR.S5W_M.V039.001.260902
- NEMESIS 설치 여부: 사용자 확인상 미설치
- HMG-API 설치 여부: 사용자 확인상 미설치
- Hyundai Developers 프로젝트/차량 API 활성화: 사용자 확인상 완료
- 목표: 공식 Hyundai Developers API 데이터 수집과 NEMESIS 헤드유닛 확장 연구를 병행하되, 서로 독립된 경로로 관리

## 1. NEMESIS 호환성 판정
공식 NEMESIS 문서는 Android 기반 Gen5W HU에서 SW Info에 S5W_M이 포함되어야 하며, S5W_L은 지원하지 않는다고 명시한다. 펌웨어 250818 이상은 동작 확인된 범위로 안내한다.
사용자의 문자열은 S5W_M 및 260902를 포함하므로 일반적인 사전 조건은 만족하는 것으로 보인다.
그러나 이것은 정확한 한국형 Ioniq 6 CEEV.KOR.S5W_M.V039.001.260902에서의 실차 검증을 뜻하지 않는다. 모델·시장·빌드별 설치 성공 증거가 따로 필요하다.

## 2. 현재 NEMESIS 릴리스/위험
- 공식 저장소 README에서 1.17.2 changelog를 확인: LivePatch app_process replacement의 저장 순서와 전원 차단 안전성 개선, Android 중단 시 USB emergency script 인식 개선.
- NEMESIS 1.17부터 /system/bin/app_process를 부팅 때 자체 스크립트로 대체한다.
- Open-HMG Discussion #444 (2026-11-28)에서 HMG-API 개발진은 두 도구가 같은 핵심 부팅 파일을 관리하는 충돌로 실제 차량 최소 2대의 Android 부팅 실패를 보고했고, NEMESIS/HMG-API를 장기적으로 분리하겠다고 발표했다.
- HMG-API 1.1.0-rc.10의 관련 수정도 아직 오프카 테스트로만 표시된 부분이 있다. 따라서 사용자의 현재 미설치 상태에서는 HMG-API를 선행 설치하지 않는다.
- 현재 NEMESIS만 설치하는 것이 상대적으로 단순한 선택이지만, 한국형 Ioniq 6 260902에 대한 정확한 실차 검증과 복구 경로가 확보되기 전에는 설치하지 않는다.

## 3. 설치 전 필수 확인 게이트
G1. 차량 SW Info 전체 화면과 모델/연식/시장 식별을 사용자 제공 자료로 확인. VIN 등 식별자는 공유하지 않음.
G2. NEMESIS 공식 Release 1.17.2 asset 및 checksum/서명 확인.
G3. 공식 설치 문서의 USB 포맷, OTA/비OTA 경로, 차량별 전제조건 확인.
G4. 동일 빌드 또는 매우 가까운 한국형 Ioniq 6에서 성공·실패 사례를 별도 탐색.
G5. emergency recovery가 실제로 사용자의 헤드유닛에서 작동하는지 검증된 증거 확보. 문서상 emergency USB 지원만으로 복구 가능성을 단정하지 않음.
G6. 12V 전원 안정성, 주차 상태, 충분한 시간, 설치 중 USB/전원 조작 금지 등 제조사/프로젝트 안전조건 확인.
G7. 모든 게이트 통과 전 설치 파일 복사·USB 삽입·설치 실행 금지.

## 4. HMG-API와의 관계
- 사용자 차량에는 현재 둘 다 설치되지 않았다고 확인됨.
- NEMESIS 설치를 진행하더라도 HMG-API를 동시에 설치하지 않는다.
- 두 프로젝트의 향후 분리 계획 및 복구 경로가 실차 검증되기 전 병행 설치 금지.
- Hyundai Developers API는 차량 헤드유닛 개조와 별개로 계속 진행한다.

## 5. 기능 활용 방향
NEMESIS는 헤드유닛에서 root 명령/패키지/서비스를 실행하는 시스템 확장 도구다. Hyundai Developers API의 Bluelink 계정 데이터 조회와 동일한 기능이 아니다.
- Hyundai Developers: 주행가능거리, 누적거리, 충전상태 등 승인된 API 데이터 수집
- NEMESIS: 헤드유닛의 로컬 앱/시스템 확장 및 연구
- 차량 제어: API 명세, 안전성, 권한, 실차 검증이 모두 확인되기 전 구현/실행하지 않는다.
- AUREN: 두 경로의 데이터·로그·근거를 분리 저장하고 IVS-0R로 검증한다.

## 6. 현재 판정
- General S5W_M / firmware threshold: 조건상 유망
- Exact Korean Ioniq 6 260902 compatibility: INDETERMINATE
- NEMESIS 1.17.2 install safety on this exact vehicle: NOT VERIFIED
- HMG-API co-install: HOLD / DO NOT INSTALL
- NEMESIS install execution: HOLD pending G1-G7
- Hyundai Developers API path: continue independently, read-only

## Official sources
- NEMESIS repository and README: https://github.com/xwtk/hmg_nemesis
- NEMESIS releases: https://github.com/xwtk/hmg_nemesis/releases
- NEMESIS service compatibility guide: https://xwtk.cloud/services/nemesis/
- HMG-API separation announcement: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API critical issue #397: https://github.com/Open-HMG/HMG-API/issues/397
- HMG-API changelog: https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md
