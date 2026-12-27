# 언더유플렉스 예약 랜딩페이지

현대백화점 신촌점 U-PLEX 지하 2층 매트블랙 앞 DJ 부스(언더유플렉스) 예약 안내 페이지.

- 정적 HTML 한 장(`index.html`), 빌드 과정 없음
- Vercel에서 이 저장소를 Import하면 push할 때마다 자동 배포
- 운영 정보는 `index.html` 맨 아래 스크립트의 `const C = {form, start, open, close}` 한 줄에서 바꿈
  - `form`: 예약 버튼에 연결할 구글폼 주소 (https://…)
  - `start`: 첫 운영일 (예: 2027-01-08)
  - `open` / `close`: 운영 시작·종료 시각 (예: 18:00 / 22:00)
