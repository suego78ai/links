import fs from 'fs';
import path from 'path';
import type { Database } from 'sql.js';
import { User, Category, PublicLink, SystemTreeNode, UserBookmark, UserNote, UserTodo } from './types';

function getDbDirAndPath(): { dbDir: string; dbPath: string } {
  let dbDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dbDir) && fs.existsSync('D:\\SICho\\links\\data')) {
    dbDir = 'D:\\SICho\\links\\data';
  }
  const dbPath = path.join(dbDir, 'portal.db3');
  return { dbDir, dbPath };
}

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  const { dbDir, dbPath } = getDbDirAndPath();

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const filebuffer = fs.readFileSync(dbPath);
    const instance = new SQL.Database(filebuffer);
    try {
      const tableSqlRes = instance.exec("SELECT sql FROM sqlite_master WHERE type='table' AND name='user_notes'");
      const tableSql = tableSqlRes.length > 0 ? (tableSqlRes[0].values[0][0] as string) : '';
      let notesMigrated = false;

      if (tableSql.includes('UNIQUE')) {
        instance.run(`
          CREATE TABLE user_notes_temp (
            note_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            node_id TEXT,
            node_title TEXT,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
        `);
        instance.run(`
          INSERT INTO user_notes_temp (note_id, user_id, node_id, node_title, content, created_at, updated_at)
          SELECT 
            note_id, 
            user_id, 
            node_id, 
            node_title, 
            content, 
            COALESCE(created_at, updated_at, datetime('now')), 
            COALESCE(updated_at, datetime('now'))
          FROM user_notes;
        `);
        instance.run("DROP TABLE user_notes;");
        instance.run("ALTER TABLE user_notes_temp RENAME TO user_notes;");
        notesMigrated = true;
      } else {
        const colCheck = instance.exec("PRAGMA table_info(user_notes)");
        const cols = colCheck.length > 0 ? colCheck[0].values.map((row: any) => row[1]) : [];
        if (!cols.includes('created_at')) {
          instance.run("ALTER TABLE user_notes ADD COLUMN created_at TEXT");
          instance.run("UPDATE user_notes SET created_at = updated_at WHERE created_at IS NULL");
          notesMigrated = true;
        }
        if (!cols.includes('node_id')) {
          instance.run("ALTER TABLE user_notes ADD COLUMN node_id TEXT");
          notesMigrated = true;
        }
        if (!cols.includes('node_title')) {
          instance.run("ALTER TABLE user_notes ADD COLUMN node_title TEXT");
          notesMigrated = true;
        }
      }

      if (notesMigrated) {
        saveDb(instance);
      }
    } catch (e) {
      console.error('user_notes migration error:', e);
    }

    try {
      const treeColCheck = instance.exec("PRAGMA table_info(system_tree)");
      const treeCols = treeColCheck.length > 0 ? treeColCheck[0].values.map((row: any) => row[1]) : [];
      let treeUpdated = false;
      if (!treeCols.includes('user_id')) {
        instance.run("ALTER TABLE system_tree ADD COLUMN user_id TEXT");
        treeUpdated = true;
      }
      if (!treeCols.includes('auth_id')) {
        instance.run("ALTER TABLE system_tree ADD COLUMN auth_id TEXT");
        treeUpdated = true;
      }
      if (!treeCols.includes('auth_password')) {
        instance.run("ALTER TABLE system_tree ADD COLUMN auth_password TEXT");
        treeUpdated = true;
      }

      // Create user_system_auth table if not exists
      instance.run(`
        CREATE TABLE IF NOT EXISTS user_system_auth (
          auth_key TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          node_id TEXT NOT NULL,
          auth_id TEXT,
          auth_password TEXT
        )
      `);

      // Ensure legacy NULL user_id nodes are safely mapped to suego78 (admin) so each user has isolated trees
      const suegoUserCheck = instance.exec("SELECT user_id FROM users WHERE login_id = 'suego78'");
      if (suegoUserCheck.length > 0 && suegoUserCheck[0].values.length > 0) {
        const suegoId = String(suegoUserCheck[0].values[0][0]);
        const nullCheck = instance.exec("SELECT COUNT(*) FROM system_tree WHERE user_id IS NULL");
        const nullCount = nullCheck.length > 0 && nullCheck[0].values.length > 0 ? (nullCheck[0].values[0][0] as number) : 0;
        if (nullCount > 0) {
          instance.run("UPDATE system_tree SET user_id = ? WHERE user_id IS NULL", [suegoId]);
          treeUpdated = true;
        }
      }

      if (treeUpdated) {
        saveDb(instance);
      }
    } catch (e) {
      console.error('system_tree migration error:', e);
    }
    dbInstance = instance;
  } else {
    const instance = new SQL.Database();
    initSchemaAndSeed(instance);
    saveDb(instance);
    dbInstance = instance;
  }

  return dbInstance!;
}

export function saveDb(db: Database) {
  const { dbDir, dbPath } = getDbDirAndPath();
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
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
      order_index INTEGER NOT NULL,
      auth_id TEXT,
      auth_password TEXT
    );
  `);
  try {
    db.run("ALTER TABLE system_tree ADD COLUMN user_id TEXT");
  } catch (e) {}
  try {
    db.run("ALTER TABLE system_tree ADD COLUMN auth_id TEXT");
  } catch (e) {}
  try {
    db.run("ALTER TABLE system_tree ADD COLUMN auth_password TEXT");
  } catch (e) {}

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
      user_id TEXT NOT NULL,
      node_id TEXT,
      node_title TEXT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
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

  // 8. User System Auth (Private credentials per node)
  db.run(`
    CREATE TABLE IF NOT EXISTS user_system_auth (
      auth_key TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      node_id TEXT NOT NULL,
      auth_id TEXT,
      auth_password TEXT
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
  db.run(`INSERT INTO user_notes VALUES ('note-1', 'u-active-1', '📌 오늘 업무 메모:\n- 14:00 입시 면접위원 사전 브리핑 참석\n- 수기 평가표 제출 상태 확인 및 검수', '${now}', '${now}')`);

  // User Todos
  db.run(`INSERT INTO user_todos VALUES ('todo-1', 'u-active-1', '입시 면접위원 오리엔테이션 자료 검토', 0, '${now}')`);
  db.run(`INSERT INTO user_todos VALUES ('todo-2', 'u-active-1', '학사 정보 시스템 성적 입력 상태 확인', 1, '${now}')`);
}
