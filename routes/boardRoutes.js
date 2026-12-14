// express module 불러오기
const express = require('express');
// 라우터 생성
const router = express.Router();

// 게시판 메인(/board) 접속 시 글목록으로 이동
router.get('/', (req, res) => {
  res.redirect('/board/list');
});

// 글쓰기
router.route('/write')
  .get((req, res) => {
    // 로그인 확인 (13강: 로그인 안 되어 있으면 로그인 페이지로 이동)
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    res.render('write');
  })
  .post(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    // post data 가져오기 (작성자는 세션의 아이디 사용)
    const userid = req.session.userid;
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).send('필수값이 입력되지 않았습니다.');
    }
    // mysql 연결 불러오기
    let dbConn = require('../db/dbConnect');
    // 글 등록
    try {
      // [추가기능] SQL 보안: ? 자리표시자 사용 (작은따옴표 입력 오류·SQL 인젝션 방지)
      let sql = `insert into board values (NULL, ?, ?, ?, 0, now(), '')`;
      let [results] = await dbConn.query(sql, [userid, title, content]);
      console.log('글쓰기 성공;', results);
      return res.render('write_res', { error: false });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.render('write_res', { error: true });
    }
  });

// 리스트 페이지
router.route('/list{/*page}') // 선택적 파라미터로 page 값 받기
  .get(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    let page = parseInt(req.params.page) || 0; // page가 없으면 0
    // db 연결
    let dbConn = require('../db/dbConnect');
    // 전체 글의 수 확인
    let totalCount = 0; // 전체 글 수
    let pageCount = 5;  // 페이지당 글 수
    let totalPage = 0;  // 전체 페이지 수
    let offset = 0;     // 페이지의 첫 글의 위치

    // [추가기능] 제목 검색 (11강 like 사용)
    let q = req.query.q || '';
    let where = q ? `where title like ?` : '';
    let params = q ? [`%${q}%`] : [];

    try {
      let sql = `select count(*) as cnt from board ${where}`;
      let [rows] = await dbConn.query(sql, params);
      totalCount = rows[0].cnt;
      totalPage = Math.ceil(totalCount / pageCount);
      if (totalPage == 0) totalPage = 1;
      if (page >= totalPage) page = totalPage - 1;
      offset = page * pageCount;

      // 11강: order by, limit 시작, 개수
      sql = `select * from board ${where} order by idx desc limit ?, ?`;
      [rows] = await dbConn.query(sql, [...params, offset, pageCount]);

      return res.render('list', {
        rows: rows, page: page, totalPage: totalPage,
        q: q, name: req.session.name // [추가기능] 검색어, 로그인 이름
      });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.status(400).send('쿼리 실행 오류');
    }
  });

// 글보기
router.route('/view/:idx')
  .get(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    let idx = req.params.idx;
    let page = parseInt(req.query.page) || 0; // 원래 보던 목록 페이지
    let dbConn = require('../db/dbConnect');
    try {
      let sql = `select * from board where idx = ?`;
      let [rows] = await dbConn.query(sql, [idx]);
      if (rows.length == 0) {
        return res.status(404).send('글이 없습니다.');
      }
      // 글 작성자가 아니면 조회수 증가 (11강 update)
      if (rows[0].userid != req.session.userid) {
        sql = `update board set hit = hit + 1 where idx = ?`;
        await dbConn.query(sql, [idx]);
        rows[0].hit = rows[0].hit + 1;
      }
      return res.render('view', {
        row: rows[0], userid: req.session.userid, page: page,
        q: req.query.q || '' // [추가기능] 검색어 유지
      });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.status(400).send('쿼리 실행 오류');
    }
  });

// 글수정
router.route('/edit/:idx')
  .get(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    let idx = req.params.idx;
    let dbConn = require('../db/dbConnect');
    try {
      let sql = `select * from board where idx = ?`;
      let [rows] = await dbConn.query(sql, [idx]);
      if (rows.length == 0) {
        return res.status(404).send('글이 없습니다.');
      }
      // 글 작성자만 수정 가능
      if (rows[0].userid != req.session.userid) {
        return res.status(403).send('글 작성자만 수정할 수 있습니다.');
      }
      return res.render('edit', { row: rows[0] });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.status(400).send('쿼리 실행 오류');
    }
  })
  .post(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    let idx = req.params.idx;
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).send('필수값이 입력되지 않았습니다.');
    }
    let dbConn = require('../db/dbConnect');
    try {
      // 작성자 확인 후 수정 (11강 update ... where 조건)
      let sql = `update board set title = ?, content = ? where idx = ? and userid = ?`;
      let [results] = await dbConn.query(sql, [title, content, idx, req.session.userid]);
      if (results.affectedRows == 0) {
        return res.render('edit_res', { error: true });
      }
      return res.render('edit_res', { error: false });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.render('edit_res', { error: true });
    }
  });

// 글삭제
router.route('/del/:idx')
  .get(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    let idx = req.params.idx;
    let dbConn = require('../db/dbConnect');
    try {
      let sql = `select * from board where idx = ?`;
      let [rows] = await dbConn.query(sql, [idx]);
      if (rows.length == 0) {
        return res.status(404).send('글이 없습니다.');
      }
      // 글 작성자만 삭제 가능
      if (rows[0].userid != req.session.userid) {
        return res.status(403).send('글 작성자만 삭제할 수 있습니다.');
      }
      return res.render('del', { idx: idx });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.status(400).send('쿼리 실행 오류');
    }
  })
  .post(async (req, res) => {
    // 로그인 확인
    if (!req.session.userid) {
      return res.redirect('/users/login');
    }
    let idx = req.params.idx;
    let dbConn = require('../db/dbConnect');
    try {
      // 작성자 확인 후 삭제 (11강 delete ... where 조건)
      let sql = `delete from board where idx = ? and userid = ?`;
      let [results] = await dbConn.query(sql, [idx, req.session.userid]);
      if (results.affectedRows == 0) {
        return res.render('del_res', { error: true });
      }
      return res.render('del_res', { error: false });
    } catch (err) {
      console.error('쿼리 실행 오류:', err);
      return res.render('del_res', { error: true });
    }
  });

// 모듈 내보내기
module.exports = router;
