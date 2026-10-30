# main

부서 내 파편화된 업무 및 외부 링크를 카테고리별 포틀릿 카드 위젯으로 통합 제공하고, 이중 회원가입 모델(가입 승인제 + 사전등록제)과 개인 맞춤형 대시보드(Tree View 업무 시스템, 핀 고정, 즐겨찾기, 퀵 메모)를 지원하는 차세대 부서 전용 포털 시스템입니다.

---

## 🚀 주요 기능 (Key Features)

1. **이중 가입/인증 라이프사이클**:
   - **INVITED**: 관리자가 사전 등록한 계정. `/set-password`에서 비밀번호 설정 시 `ACTIVE`로 전환.
   - **PENDING**: 일반 사용자의 가입 신청 상태. 관리자 대시보드에서 [승인](ACTIVE) 또는 [반려](REJECTED).
   - **ACTIVE**: 승인된 정상 로그인 계정. 공용 포틀릿 및 My Workspace 이용 가능.
   - **BLOCKED**: 관리자가 차단한 계정.
2. **공용 메인 포틀릿 그리드 (`/`)**:
   - 대외기관, 학사, 행정 등 동적 카테고리 분류 및 3~4열 반응형 카드 위젯.
   - 검색, 태그 필터, 빠른 링크 이동.
3. **개인 업무 대시보드 (My Workspace - `/workspace`)**:
   - **트리 구조(Tree View) 포털**: 면접시스템, 입시시스템, 입시 TEST 시스템, 입학전형 계층 폴더 및 링크.
   - **개인화 위젯**: 핀 고정 (Pin) 시스템, My 프라이빗 북마크, 퀵 메모 & To-Do 체크리스트.
4. **관리자 대시보드 (`/admin`)**:
   - 회원 승인/반려/차단/사전등록/권한 관리.
   - 공용 포틀릿 카테고리 및 링크 CRUD.
   - 업무 시스템 트리 노드 CRUD.

---

## 🛠 기술 스택 (Tech Stack)

- **Framework**: Next.js 14+ (App Router, TypeScript)
- **Styling**: Tailwind CSS, Lucide Icons
- **Database & Auth**: Supabase (PostgreSQL) + LocalStorage Mock Adapter (오프라인/데모 즉시 실행 지원)

---

## 📦 설치 및 실행 방법 (Getting Started)

### 1. 의존성 설치
```bash
npm install
```

### 2. 개발 및 로컬 서버 실행
- **원클릭 자동 실행**: `start_server.bat` 파일을 더블 클릭합니다. (서버가 백그라운드에서 포트 2114로 실행되고 브라우저가 열린 후 콘솔 창이 자동으로 닫힙니다.)
  - 로컬 접속: `http://localhost:2114`
  - 도메인 접속: `https://links.mojuk.kr` (리버스 프록시 연동 시)
- **원클릭 서버 종료**: `stop_server.bat` 파일을 더블 클릭합니다.
- **디버그 모드 실행**: `start_server_debug.bat` 파일을 더블 클릭하여 콘솔 로그를 실시간으로 확인합니다.
- **수동 실행**: `npm run dev` 실행 후 브라우저에서 `http://localhost:2114`에 접속합니다.

### 3. SICho 서버 환경 실행 (`D:\SICho\links` / IP: `211.105.65.17`)
- **서버 원클릭 자동 실행**: `start_server_sicho.bat`
  - 서버 접속: `http://211.105.65.17:2114`
  - 로컬 접속: `http://localhost:2114`
- **서버 원클릭 종료**: `stop_server_sicho.bat`
- **서버 디버그 모드 실행**: `start_server_sicho_debug.bat`

### 4. 도메인 환경 실행 (`links.mojuk.kr`)
- **도메인 원클릭 자동 실행**: `start_server_mojuk.bat`
  - 대표 도메인 접속: `https://links.mojuk.kr`
  - 도메인 직접 접속: `http://links.mojuk.kr:2114`
- **도메인 원클릭 서버 종료**: `stop_server_mojuk.bat`
- **도메인 디버그 모드 실행**: `start_server_mojuk_debug.bat`

---

## 🚀 211.105.65.17 서버 원클릭 배포 가이드

### [방법 1] 로컬 PC에서 원격 서버로 바로 배포하기
1. 로컬에서 `deploy_to_server.bat` 실행
2. 메뉴 선택:
   - `[1]` **네트워크 공유(SMB) 직접 동기화**: `\\211.105.65.17\d$\SICho\links`로 불필요한 캐시 제외 후 초고속 복사
   - `[2]` **배포용 ZIP 패키지 생성**: `deploy_links_211.zip` 자동 생성 (수동 복사용)
   - `[3]` **SCP(SSH) 전송**: SSH를 통한 원격 전송

### [방법 2] 211.105.65.17 서버(`D:\SICho\links`)에서 최초 설정/실행
1. **서버 환경 자동 세팅**: `setup_server.bat` 실행 (`npm install` 및 포트 2114 방화벽 자동 개방)
2. **방화벽 개방 (수동 필요 시)**: `allow_firewall_port_2114.bat` (우클릭 -> 관리자 권한으로 실행)
3. **윈도우 부팅 시 자동 시작 등록**: `install_startup_task.bat` (서버 재부팅 시에도 백그라운드 자동 시작)
4. **서버 구동**: `start_server_mojuk.bat` 더블 클릭

---

## 🗄 DB 스키마 및 Supabase 연동 설정

1. Supabase 대시보드에서 새 프로젝트를 생성합니다.
2. `supabase/schema.sql` 파일의 내용을 SQL Editor에 복사하여 실행합니다.
3. Root 디렉토리에 `.env.local` 파일을 생성하고 `.env.example`을 참조하여 환경 변수를 입력합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

---

## 🌐 GitHub & Vercel / Cloudflare Pages 배포 가이드

1. **GitHub Private Repository에 푸시**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Department Portlet Portal"
   git branch -M main
   git remote add origin https://github.com/your-username/dept-portal.git
   git push -u origin main
   ```
2. **Vercel 배포**:
   - Vercel 대시보드에서 `Import Project` 선택 후 해당 Git 저장소를 선택합니다.
   - Environment Variables에 `NEXT_PUBLIC_SUPABASE_URL`과 `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 등록합니다.
   - Deploy 클릭 후 완료합니다.
3. **커스텀 서브도메인 연결**:
   - Vercel 프로젝트 설정 ➔ `Domains` 메뉴 진입.
   - `dept-portal.yourdomain.ac.kr` 입력 후 DNS CNAME 레코드 설정 안내에 따라 도메인 설정.
