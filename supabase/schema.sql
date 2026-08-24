-- 부서 맞춤형 포틀릿 북마크 & 시스템 포털 (Department Portlet Portal) Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. 사용자 테이블 (users)
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    login_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    role VARCHAR(20) DEFAULT 'USER', -- 'ADMIN', 'USER'
    status VARCHAR(20) DEFAULT 'PENDING', -- 'INVITED', 'PENDING', 'ACTIVE', 'BLOCKED', 'REJECTED'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE
);

-- 2. 공용 카테고리 (categories)
CREATE TABLE IF NOT EXISTS categories (
    category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    icon_name VARCHAR(50) DEFAULT 'folder',
    order_index INT DEFAULT 0
);

-- 3. 공용 포틀릿 링크 (public_links)
CREATE TABLE IF NOT EXISTS public_links (
    link_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(category_id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    owner_tag VARCHAR(50),
    order_index INT DEFAULT 0
);

-- 4. 트리 구조 업무 시스템 (system_tree)
CREATE TABLE IF NOT EXISTS system_tree (
    node_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES system_tree(node_id) ON DELETE CASCADE, -- NULL이면 최상위 카테고리/폴더
    title VARCHAR(100) NOT NULL,
    url TEXT, -- 폴더 노드인 경우 NULL
    order_index INT DEFAULT 0
);

-- 5. 개인 북마크 & 핀 고정 (user_bookmarks)
CREATE TABLE IF NOT EXISTS user_bookmarks (
    bookmark_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    url TEXT NOT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. 개인 퀵 메모 (user_notes)
CREATE TABLE IF NOT EXISTS user_notes (
    note_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    content TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Initial Seed Data Insertion
-- Insert Default Admin User
INSERT INTO users (login_id, name, email, password_hash, role, status)
VALUES ('admin', '최고관리자', 'admin@dept.ac.kr', 'admin123!', 'ADMIN', 'ACTIVE')
ON CONFLICT (login_id) DO NOTHING;

-- Insert Invited Test User
INSERT INTO users (login_id, name, email, password_hash, role, status)
VALUES ('invited_user', '사전등록자', 'invited@dept.ac.kr', NULL, 'USER', 'INVITED')
ON CONFLICT (login_id) DO NOTHING;

-- Default Categories
INSERT INTO categories (name, icon_name, order_index) VALUES
('대외기관', 'globe', 1),
('학사', 'graduation-cap', 2),
('행정', 'briefcase', 3)
ON CONFLICT DO NOTHING;

-- Seed Public Links
DO $$
DECLARE
    cat_external UUID;
    cat_academic UUID;
    cat_admin UUID;
BEGIN
    SELECT category_id INTO cat_external FROM categories WHERE name = '대외기관' LIMIT 1;
    SELECT category_id INTO cat_academic FROM categories WHERE name = '학사' LIMIT 1;
    SELECT category_id INTO cat_admin FROM categories WHERE name = '행정' LIMIT 1;

    IF cat_external IS NOT NULL THEN
        INSERT INTO public_links (category_id, title, url, description, owner_tag, order_index) VALUES
        (cat_external, '진학사 어플라이', 'https://www.jinhakapply.com', '원서 접수 및 입시 지원 모니터링', '입학처', 1),
        (cat_external, '유웨이 어플라이', 'https://www.uwayapply.com', '대외 입시 접수 및 경쟁률 조회', '입학처', 2);
    END IF;

    IF cat_academic IS NOT NULL THEN
        INSERT INTO public_links (category_id, title, url, description, owner_tag, order_index) VALUES
        (cat_academic, '학사정보시스템', 'https://academic.dept.ac.kr', '학생 성적, 수강신청 및 종합 학사 관리', '교무처', 1),
        (cat_academic, 'LMS 종합강의실', 'https://lms.dept.ac.kr', '온라인 강의 및 출결 관리', '교무혁신팀', 2);
    END IF;

    IF cat_admin IS NOT NULL THEN
        INSERT INTO public_links (category_id, title, url, description, owner_tag, order_index) VALUES
        (cat_admin, '전자결재 포털', 'https://approval.dept.ac.kr', '문서 결재 및 기안 승인 시스템', '총무팀', 1),
        (cat_admin, '부서 통합웹 메일', 'https://mail.dept.ac.kr', '부서 교직원 전용 업무 메일함', '정보전산원', 2);
    END IF;
END $$;

-- Seed System Tree (면접시스템, 입시시스템, 입시 TEST 시스템, 입학전형)
DO $$
DECLARE
    node_interview UUID;
    node_admission UUID;
    node_test UUID;
    node_recruitment UUID;
BEGIN
    -- Top Level Folder 1: 면접시스템
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES (NULL, '면접시스템', NULL, 1) RETURNING node_id INTO node_interview;
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES
    (node_interview, '진학사', 'https://www.jinhakapply.com', 1),
    (node_interview, '유웨이', 'https://www.uwayapply.com', 2);

    -- Top Level Folder 2: 입시시스템
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES (NULL, '입시시스템', NULL, 2) RETURNING node_id INTO node_admission;
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES
    (node_admission, '면접평가시스템', 'https://interview-eval.dept.ac.kr', 1),
    (node_admission, '면접 예약시스템', 'https://interview-reserve.dept.ac.kr', 2),
    (node_admission, '면접접수시스템', 'https://interview-reg.dept.ac.kr', 3),
    (node_admission, '면접접수자 확인시스템', 'https://interview-check.dept.ac.kr', 4);

    -- Top Level Folder 3: 입시 TEST 시스템
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES (NULL, '입시 TEST 시스템', NULL, 3) RETURNING node_id INTO node_test;
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES
    (node_test, '면접평가시스템', 'https://test-eval.dept.ac.kr', 1),
    (node_test, '면접 예약시스템', 'https://test-reserve.dept.ac.kr', 2),
    (node_test, '면접접수시스템', 'https://test-reg.dept.ac.kr', 3),
    (node_test, '면접접수자 확인시스템', 'https://test-check.dept.ac.kr', 4);

    -- Top Level Folder 4: 입학전형
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES (NULL, '입학전형', NULL, 4) RETURNING node_id INTO node_recruitment;
    INSERT INTO system_tree (parent_id, title, url, order_index) VALUES
    (node_recruitment, '입시종합정보시스템', 'https://ipsi-info.dept.ac.kr', 1),
    (node_recruitment, 'XTEB', 'https://xteb.dept.ac.kr', 2),
    (node_recruitment, '충원시스템', 'https://refill.dept.ac.kr', 3);
END $$;
