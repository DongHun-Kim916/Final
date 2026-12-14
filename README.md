# 회원제 게시판 (웹프로그래밍 기말 프로젝트)

- 배포: Render / DB: MariaDB (user, board 테이블은 13강 구조)
- 실행: `npm start` (node index.js)
- 환경변수: DBHOST, DBUSER, DBPASSWORD, DBDATABASE

## 코드 구성
- 1번 기능: 수업 실습 코드(index.js, userRoutes.js, dbConnect.js, 로그인·회원가입·글쓰기 화면)와
  강의자료(10~13강) 코드 형식을 바탕으로 게시판 목록·글보기·수정·삭제를 연결
- 2번 CSS: public/css/style.css (`[CSS]` 표시)
- 3번 추가 기능 (`[추가기능]` 표시): 로그아웃, 로그인 사용자 표시, 제목 검색, 현재 페이지 표시,
  작성일 형식, SQL 자리표시자(?) 사용
- AI(Claude) 도움을 받은 범위는 성찰보고서에 기술
