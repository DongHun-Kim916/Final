// 환경변수 불러오기
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
// mysql2 모듈 불러오기
const mysql = require('mysql2/promise');

// DB 연결 풀 생성
const pool = mysql.createPool({
    host: process.env.DBHOST,
    user: process.env.DBUSER,
    password: process.env.DBPASSWORD,
    database: process.env.DBDATABASE,
    connectionLimit: 5,
    dateStrings: true, // [추가기능] 날짜를 'YYYY-MM-DD HH:MM:SS' 형식으로 받기
});

module.exports = pool;
