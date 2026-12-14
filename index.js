// express 모듈
const express = require('express');
// path 모듈
const path = require('path');
// 라우터 모듈
const userRoutes = require('./routes/userRoutes');
// crypto 모듈
const crypto = require('crypto');

// 서버 생성
const app = express();
// 포트 설정
const PORT = Number(process.env.PORT) || 3000;

// 뷰 엔진 설정
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 정적 파일 및 요청 본문 설정
app.use(express.static(path.join(__dirname, 'public')));

// 바디파셔
app.use(express.urlencoded({ extended: true })); //application/json 파싱
app.use(express.json()); //application/x-www-form-unlencoded 파싱

// 세션 설정
const session = require('express-session');
app.use(session({
    secret: crypto.randomBytes(32).toString('hex'),
resave: false,
    saveUninitialized: true,
    cookie: {
    maxAge: 1000*60*60*24
}
    }));

// 라우터 미들웨어 등록
app.get('/', (req, res) => {
  // [수정] 로그인 되어 있으면 게시판 목록, 아니면 로그인 페이지
  if (req.session.userid) {
    return res.redirect('/board/list');
  }
  res.redirect('/users/login');
});
app.use('/users', require('./routes/userRoutes'));
app.use('/board', require('./routes/boardRoutes'));

// 서버 실행
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
    
