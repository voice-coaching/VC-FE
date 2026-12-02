<p align="center">
  <img src="public/app-icon-192.png" width="80" alt="SpeakAI 앱 아이콘">
</p>

<h1 align="center">SpeakAI</h1>

<p align="center">
  한국어 발음과 억양을 연습하는 AI 음성 코치<br>
  뉴스 한 문장부터 직접 쓴 발표 원고까지, 소리 내어 읽고 내 발화를 돌아보세요.
</p>

<p align="center">
  <a href="https://vc-fe.vercel.app/"><strong>서비스 열기 ↗</strong></a> ·
  <a href="#로컬에서-실행하기">로컬에서 실행하기</a> ·
  <a href="docs/architecture/architecture.md">아키텍처 문서</a>
</p>

## 화면 미리보기

| 홈 | 뉴스 연습 | 아나운서 따라 읽기 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/03-home.png" width="240" alt="SpeakAI 홈 화면"> | <img src="docs/screenshots/04-news.png" width="240" alt="뉴스 연습 화면"> | <img src="docs/screenshots/06-announcer.png" width="240" alt="아나운서 따라 읽기 화면"> |

## 무엇을 연습할 수 있나요?

| 연습 모드 | 활용 방법 |
| --- | --- |
| **뉴스 읽기** | 뉴스 원고를 읽고 녹음한 뒤, 분석 결과에서 내 발음을 확인합니다. |
| **짧은 문장** | 카테고리에서 문장을 골라 한 문장씩 집중해서 연습합니다. |
| **아나운서 따라 읽기** | 기준 음성을 듣고 같은 원고를 녹음하며 억양과 발화속도를 연습합니다. |
| **내 원고** | 발표문이나 면접 답변처럼 실제로 말할 내용을 입력해 연습합니다. |
| **발음·억양 클래스** | 발음과 억양 중 연습할 주제를 골라 학습합니다. |

녹음을 마치면 코칭 리포트에서 종합 점수와 항목별 피드백을 확인할 수 있습니다. 지난 연습 결과는 **마이페이지 → 학습 기록**에서 다시 볼 수 있습니다.

## 로컬에서 실행하기

Node.js 22 이상과 npm을 준비한 뒤 저장소 루트에서 실행합니다.

```sh
npm ci
```

1. [환경 설정 예시](.env.example)를 같은 폴더에 `.env.local`로 복사합니다. PowerShell에서는 `Copy-Item .env.example .env.local`을 사용합니다.
2. 로그인과 학습 기록을 사용하려면 `API_BASE_URL`을 개발 백엔드 주소로 바꿉니다. 녹음 분석을 테스트할 때는 `NEXT_PUBLIC_DIRECT_ANALYSIS_ORIGIN`이 사용할 분석 서버를 가리키는지 확인합니다.
3. `npm run dev`를 실행하고 [localhost:3000](http://localhost:3000)을 엽니다. 녹음할 때 브라우저의 마이크 접근을 허용합니다.

| 개발 명령 | 용도 |
| --- | --- |
| `npm run lint` | ESLint 검사 |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 프로덕션 빌드로 서버 실행 |
| `npm run verify:api` | API 계약 검사 |

## 개발 문서

프런트엔드는 **Next.js 16 App Router · React 19 · TypeScript**로 구성합니다. 화면 스타일에는 Tailwind CSS, 서버 데이터 관리에는 TanStack Query, 모바일 앱에는 Capacitor를 사용합니다.

- [프런트엔드 디렉터리 구조](docs/architecture/directory.md)
- [백엔드 API 엔드포인트](docs/api/endpoints.md)
- [코칭 리포트의 항목별 점수 표시 기준](docs/api/analysis-score-breakdown.md)
- [iOS·Android 앱 개발 가이드](docs/native-app.md)
