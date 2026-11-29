# 완료 학습 기록 표시

`/mypage/history`는 `/api/users/me/training-sessions?status=COMPLETED&page=…&size=20`의 완료 목록을 기준으로 표시한다. 목록 진입 시 각 세션 상세 및 canonical 분석 결과를 선조회하지 않으며, 코칭 교정 항목·피드백 유무로 완료 기록을 숨기지 않는다. 기존 상세 화면을 열면 세션·분석 결과를 조회하고 실패 안내·재시도를 제공한다. 목록의 페이지 이동·사용자별 캐시·스크롤 복원을 유지한다.

현재 목록 DTO에는 origin/category가 없으므로 문장 콘텐츠의 내 문장 분류와 승급시험 제외에 필요한 콘텐츠 메타데이터 조회는 유지한다. 동일 콘텐츠는 한 번만 조회하고 사용자별 기존 콘텐츠 캐시를 재사용한다. 확인된 승급시험은 제외하며, 확인하지 못한 콘텐츠는 전체 목록에서 숨기지 않고 분류 오류·재시도를 안내한다. 내 문장 탭은 USER_INPUT으로 확인된 기록만 표시하며 분류 실패도 재시도할 수 있다. 따라서 모든 숫자형 상세 요청이 사라지는 것은 아니며, 세션·분석 선조회와 콘텐츠 중복 요청이 제거된다.

`/mypage/history`에서는 별도 ‘새 음성 분석 기록’ 영역을 렌더링하지 않으며 `/api/direct-analysis-history`를 호출하지 않는다. 전체·유형별 탭, 재시도, 페이지 추가는 기존 완료 학습 세션 목록만 사용한다. 직접 분석 저장 기록은 `/saved`의 `DirectHistory`에서 기존 API로 조회하며, 직접 분석 결과 연결·백엔드 API·AI 계약·스키마·점수 계산은 변경하지 않는다.

리포트 저장 선택은 기존 사용자별 localStorage 북마크다. 이번 변경은 서버 저장/학습 완료/승급 명령을 추가하거나 재전송하지 않는다. 전체 기록 조회와 저장 북마크는 별개이며, 다른 기기로 북마크를 동기화하지 않는다.

검증 명령: `node --import tsx --test scripts/history-visibility.test.ts scripts/history-pages.test.ts scripts/history-cache.test.ts` 및 로컬 서버의 `node scripts/verify-history-visibility.mjs`. 브라우저 검증은 목록·분류 실패/재시도·빈 목록·유형 전환·상세 오류/재시도·페이지 추가를 확인하고 모든 시나리오에서 직접 분석 목록 요청이 0회인지 검사한다. 운영 사용자 원본 데이터는 수정하지 않는다.

#143 검증 결과: 위 자동 테스트와 `scripts/navigation-history.test.ts` 총 22건, 로컬 프로덕션 서버의 Chrome 시나리오 6개, TypeScript 검사, 변경 파일 ESLint, webpack 프로덕션 빌드 통과. 모든 브라우저 시나리오에서 직접 분석 목록 요청은 0회다. API는 로컬 대역을 사용했으며 운영 배포·운영 데이터 검증은 포함하지 않는다.
