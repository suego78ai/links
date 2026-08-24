import fs from 'fs';
import path from 'path';
import type { Database } from 'sql.js';
import { User, Category, PublicLink, SystemTreeNode, UserBookmark, UserNote, UserTodo } from './types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'portal.db3');

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const filebuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(filebuffer);
  } else {
    const instance = new SQL.Database();
    initSchemaAndSeed(instance);
    saveDb(instance);
    dbInstance = instance;
  }

  return dbInstance!;
}

export function saveDb(db: Database) {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function initSchemaAndSeed(db: Database) {
  // 1. Users Table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      login_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT,
      role TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      approved_at TEXT
    );
  `);

  // 2. Categories Table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      category_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      order_index INTEGER NOT NULL
    );
  `);

  // 3. Public Links Table
  db.run(`
    CREATE TABLE IF NOT EXISTS public_links (
      link_id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      description TEXT NOT NULL,
      owner_tag TEXT NOT NULL,
      order_index INTEGER NOT NULL
    );
  `);

  // 4. System Tree Table
  db.run(`
    CREATE TABLE IF NOT EXISTS system_tree (
      node_id TEXT PRIMARY KEY,
      user_id TEXT,
      parent_id TEXT,
      title TEXT NOT NULL,
      url TEXT,
      order_index INTEGER NOT NULL
    );
  `);
  try {
    db.run("ALTER TABLE system_tree ADD COLUMN user_id TEXT");
  } catch (e) {
    // Column may already exist
  }

  // 5. User Bookmarks Table
  db.run(`
    CREATE TABLE IF NOT EXISTS user_bookmarks (
      bookmark_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      is_pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  // 6. User Notes Table
  db.run(`
    CREATE TABLE IF NOT EXISTS user_notes (
      note_id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 7. User Todos Table
  db.run(`
    CREATE TABLE IF NOT EXISTS user_todos (
      todo_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      text TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  // --- Insert Initial Seed Data ---
  const now = new Date().toISOString();

  // Users
  db.run(`INSERT INTO users VALUES ('u-admin-1', 'admin', '최고관리자', 'admin@dept.ac.kr', 'admin123!', 'ADMIN', 'ACTIVE', '${now}', '${now}')`);
  db.run(`INSERT INTO users VALUES ('u-invited-1', 'invited_user', '사전등록교교원', 'invited@dept.ac.kr', NULL, 'USER', 'INVITED', '${now}', NULL)`);
  db.run(`INSERT INTO users VALUES ('u-pending-1', 'kim_staff', '김행정', 'kim@dept.ac.kr', 'user123!', 'USER', 'PENDING', '${now}', NULL)`);
  db.run(`INSERT INTO users VALUES ('u-active-1', 'lee_professor', '이교수', 'lee@dept.ac.kr', 'user123!', 'USER', 'ACTIVE', '${now}', '${now}')`);

  // Categories
  db.run(`INSERT INTO categories VALUES ('cat-1', '대외기관', 'Globe', 1)`);
  db.run(`INSERT INTO categories VALUES ('cat-2', '학사시스템', 'GraduationCap', 2)`);
  db.run(`INSERT INTO categories VALUES ('cat-3', '행정포털', 'Briefcase', 3)`);
  db.run(`INSERT INTO categories VALUES ('cat-4', '부서업무지원', 'Layers', 4)`);

  // Public Links
  db.run(`INSERT INTO public_links VALUES ('link-1', 'cat-1', '진학사 어플라이', 'https://www.jinhakapply.com', '원서 접수 현황 및 입시 지원 통합 모니터링', '입학처', 1)`);
  db.run(`INSERT INTO public_links VALUES ('link-2', 'cat-1', '유웨이 어플라이', 'https://www.uwayapply.com', '대외 입시 접수 플랫폼 및 실시간 경쟁률 확인', '입학처', 2)`);
  db.run(`INSERT INTO public_links VALUES ('link-3', 'cat-2', '종합 학사정보시스템', 'https://academic.dept.ac.kr', '학생 성적, 수강신청 및 종합 학사 행정 처리', '교무처', 1)`);
  db.run(`INSERT INTO public_links VALUES ('link-4', 'cat-2', 'LMS 스마트 강의실', 'https://lms.dept.ac.kr', '온라인 강의 출석, 과제 제출 및 강좌 통합 관리', '교무혁신팀', 2)`);
  db.run(`INSERT INTO public_links VALUES ('link-5', 'cat-3', '전자결재 시스템', 'https://approval.dept.ac.kr', '공문서 기안, 문서 결재 및 공람 문서함', '총무팀', 1)`);
  db.run(`INSERT INTO public_links VALUES ('link-6', 'cat-3', '부서 웹메일 서비스', 'https://mail.dept.ac.kr', '교교원 공식 메일 수발신 및 대용량 파일 첨부', '정보전산원', 2)`);
  db.run(`INSERT INTO public_links VALUES ('link-7', 'cat-4', '시설물 예약 포털', 'https://facility.dept.ac.kr', '부서 회의실, 강당 및 업무 장비 대여 신청', '시설관리팀', 1)`);
  db.run(`INSERT INTO public_links VALUES ('link-8', 'cat-4', '업무 서식 자료실', 'https://docs.dept.ac.kr', '부서 공통 표준 양식 및 행정 서식 다운로드', '기획처', 2)`);

  // System Tree
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-1', NULL, NULL, '면접시스템', NULL, 1)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-1-1', NULL, 'tree-1', '진학사', 'https://www.jinhakapply.com', 1)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-1-2', NULL, 'tree-1', '유웨이', 'https://www.uwayapply.com', 2)`);

  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-2', NULL, NULL, '입시시스템', NULL, 2)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-2-1', NULL, 'tree-2', '면접평가시스템', 'https://interview-eval.dept.ac.kr', 1)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-2-2', NULL, 'tree-2', '면접 예약시스템', 'https://interview-reserve.dept.ac.kr', 2)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-2-3', NULL, 'tree-2', '면접접수시스템', 'https://interview-reg.dept.ac.kr', 3)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-2-4', NULL, 'tree-2', '면접접수자 확인시스템', 'https://interview-check.dept.ac.kr', 4)`);

  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-3', NULL, NULL, '입시 TEST 시스템', NULL, 3)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-3-1', NULL, 'tree-3', '면접평가시스템', 'https://test-eval.dept.ac.kr', 1)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-3-2', NULL, 'tree-3', '면접 예약시스템', 'https://test-reserve.dept.ac.kr', 2)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-3-3', NULL, 'tree-3', '면접접수시스템', 'https://test-reg.dept.ac.kr', 3)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-3-4', NULL, 'tree-3', '면접접수자 확인시스템', 'https://test-check.dept.ac.kr', 4)`);

  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-4', NULL, NULL, '입학전형', NULL, 4)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-4-1', NULL, 'tree-4', '입시종합정보시스템', 'https://ipsi-info.dept.ac.kr', 1)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-4-2', NULL, 'tree-4', 'XTEB', 'https://xteb.dept.ac.kr', 2)`);
  db.run(`INSERT INTO system_tree (node_id, user_id, parent_id, title, url, order_index) VALUES ('tree-4-3', NULL, 'tree-4', '충원시스템', 'https://refill.dept.ac.kr', 3)`);

  // User Bookmarks
  db.run(`INSERT INTO user_bookmarks VALUES ('bm-1', 'u-active-1', '면접평가시스템 퀵링크', 'https://interview-eval.dept.ac.kr', 1, '${now}')`);
  db.run(`INSERT INTO user_bookmarks VALUES ('bm-2', 'u-admin-1', '관리자 보안 모니터링', 'https://security.dept.ac.kr', 1, '${now}')`);

  // User Notes
  db.run(`INSERT INTO user_notes VALUES ('note-1', 'u-active-1', '📌 오늘 업무 메모:\n- 14:00 입시 면접위원 사전 브리핑 참석\n- 수기 평가표 제출 상태 확인 및 검수', '${now}')`);

  // User Todos
  db.run(`INSERT INTO user_todos VALUES ('todo-1', 'u-active-1', '입시 면접위원 오리엔테이션 자료 검토', 0, '${now}')`);
  db.run(`INSERT INTO user_todos VALUES ('todo-2', 'u-active-1', '학사 정보 시스템 성적 입력 상태 확인', 1, '${now}')`);
}
