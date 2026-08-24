import { Category, PublicLink, SystemTreeNode, User, UserBookmark, UserNote, UserTodo } from './types';

// Default Seed Data for local demo mode out-of-the-box
const SEED_USERS: User[] = [
  {
    user_id: 'u-admin-1',
    login_id: 'admin',
    name: '최고관리자',
    email: 'admin@dept.ac.kr',
    password_hash: 'admin123!',
    role: 'ADMIN',
    status: 'ACTIVE',
    created_at: new Date().toISOString(),
    approved_at: new Date().toISOString(),
  },
  {
    user_id: 'u-invited-1',
    login_id: 'invited_user',
    name: '사전등록교교원',
    email: 'invited@dept.ac.kr',
    password_hash: undefined, // 비밀번호 미설정 상태
    role: 'USER',
    status: 'INVITED',
    created_at: new Date().toISOString(),
    approved_at: null,
  },
  {
    user_id: 'u-pending-1',
    login_id: 'kim_staff',
    name: '김행정',
    email: 'kim@dept.ac.kr',
    password_hash: 'user123!',
    role: 'USER',
    status: 'PENDING',
    created_at: new Date().toISOString(),
    approved_at: null,
  },
  {
    user_id: 'u-active-1',
    login_id: 'lee_professor',
    name: '이교수',
    email: 'lee@dept.ac.kr',
    password_hash: 'user123!',
    role: 'USER',
    status: 'ACTIVE',
    created_at: new Date().toISOString(),
    approved_at: new Date().toISOString(),
  },
];

const SEED_CATEGORIES: Category[] = [
  { category_id: 'cat-1', name: '대외기관', icon_name: 'Globe', order_index: 1 },
  { category_id: 'cat-2', name: '학사시스템', icon_name: 'GraduationCap', order_index: 2 },
  { category_id: 'cat-3', name: '행정포털', icon_name: 'Briefcase', order_index: 3 },
  { category_id: 'cat-4', name: '부서업무지원', icon_name: 'Layers', order_index: 4 },
];

const SEED_PUBLIC_LINKS: PublicLink[] = [
  {
    link_id: 'link-1',
    category_id: 'cat-1',
    title: '진학사 어플라이',
    url: 'https://www.jinhakapply.com',
    description: '원서 접수 현황 및 입시 지원 통합 모니터링',
    owner_tag: '입학처',
    order_index: 1,
  },
  {
    link_id: 'link-2',
    category_id: 'cat-1',
    title: '유웨이 어플라이',
    url: 'https://www.uwayapply.com',
    description: '대외 입시 접수 플랫폼 및 실시간 경쟁률 확인',
    owner_tag: '입학처',
    order_index: 2,
  },
  {
    link_id: 'link-3',
    category_id: 'cat-2',
    title: '종합 학사정보시스템',
    url: 'https://academic.dept.ac.kr',
    description: '학생 성적, 수강신청 및 종합 학사 행정 처리',
    owner_tag: '교무처',
    order_index: 1,
  },
  {
    link_id: 'link-4',
    category_id: 'cat-2',
    title: 'LMS 스마트 강의실',
    url: 'https://lms.dept.ac.kr',
    description: '온라인 강의 출석, 과제 제출 및 강좌 통합 관리',
    owner_tag: '교무혁신팀',
    order_index: 2,
  },
  {
    link_id: 'link-5',
    category_id: 'cat-3',
    title: '전자결재 시스템',
    url: 'https://approval.dept.ac.kr',
    description: '공문서 기안, 문서 결재 및 공람 문서함',
    owner_tag: '총무팀',
    order_index: 1,
  },
  {
    link_id: 'link-6',
    category_id: 'cat-3',
    title: '부서 웹메일 서비스',
    url: 'https://mail.dept.ac.kr',
    description: '교교원 공식 메일 수발신 및 대용량 파일 첨부',
    owner_tag: '정보전산원',
    order_index: 2,
  },
  {
    link_id: 'link-7',
    category_id: 'cat-4',
    title: '시설물 예약 포털',
    url: 'https://facility.dept.ac.kr',
    description: '부서 회의실, 강당 및 업무 장비 대여 신청',
    owner_tag: '시설관리팀',
    order_index: 1,
  },
  {
    link_id: 'link-8',
    category_id: 'cat-4',
    title: '업무 서식 자료실',
    url: 'https://docs.dept.ac.kr',
    description: '부서 공통 표준 양식 및 행정 서식 다운로드',
    owner_tag: '기획처',
    order_index: 2,
  },
];

const SEED_SYSTEM_TREE: SystemTreeNode[] = [
  {
    node_id: 'tree-1',
    parent_id: null,
    title: '면접시스템',
    url: null,
    order_index: 1,
    children: [
      { node_id: 'tree-1-1', parent_id: 'tree-1', title: '진학사', url: 'https://www.jinhakapply.com', order_index: 1 },
      { node_id: 'tree-1-2', parent_id: 'tree-1', title: '유웨이', url: 'https://www.uwayapply.com', order_index: 2 },
    ],
  },
  {
    node_id: 'tree-2',
    parent_id: null,
    title: '입시시스템',
    url: null,
    order_index: 2,
    children: [
      { node_id: 'tree-2-1', parent_id: 'tree-2', title: '면접평가시스템', url: 'https://interview-eval.dept.ac.kr', order_index: 1 },
      { node_id: 'tree-2-2', parent_id: 'tree-2', title: '면접 예약시스템', url: 'https://interview-reserve.dept.ac.kr', order_index: 2 },
      { node_id: 'tree-2-3', parent_id: 'tree-2', title: '면접접수시스템', url: 'https://interview-reg.dept.ac.kr', order_index: 3 },
      { node_id: 'tree-2-4', parent_id: 'tree-2', title: '면접접수자 확인시스템', url: 'https://interview-check.dept.ac.kr', order_index: 4 },
    ],
  },
  {
    node_id: 'tree-3',
    parent_id: null,
    title: '입시 TEST 시스템',
    url: null,
    order_index: 3,
    children: [
      { node_id: 'tree-3-1', parent_id: 'tree-3', title: '면접평가시스템', url: 'https://test-eval.dept.ac.kr', order_index: 1 },
      { node_id: 'tree-3-2', parent_id: 'tree-3', title: '면접 예약시스템', url: 'https://test-reserve.dept.ac.kr', order_index: 2 },
      { node_id: 'tree-3-3', parent_id: 'tree-3', title: '면접접수시스템', url: 'https://test-reg.dept.ac.kr', order_index: 3 },
      { node_id: 'tree-3-4', parent_id: 'tree-3', title: '면접접수자 확인시스템', url: 'https://test-check.dept.ac.kr', order_index: 4 },
    ],
  },
  {
    node_id: 'tree-4',
    parent_id: null,
    title: '입학전형',
    url: null,
    order_index: 4,
    children: [
      { node_id: 'tree-4-1', parent_id: 'tree-4', title: '입시종합정보시스템', url: 'https://ipsi-info.dept.ac.kr', order_index: 1 },
      { node_id: 'tree-4-2', parent_id: 'tree-4', title: 'XTEB', url: 'https://xteb.dept.ac.kr', order_index: 2 },
      { node_id: 'tree-4-3', parent_id: 'tree-4', title: '충원시스템', url: 'https://refill.dept.ac.kr', order_index: 3 },
    ],
  },
];

const SEED_USER_BOOKMARKS: UserBookmark[] = [
  {
    bookmark_id: 'bm-1',
    user_id: 'u-active-1',
    title: '면접평가시스템 퀵링크',
    url: 'https://interview-eval.dept.ac.kr',
    is_pinned: true,
    created_at: new Date().toISOString(),
  },
  {
    bookmark_id: 'bm-2',
    user_id: 'u-admin-1',
    title: '관리자 보안 모니터링',
    url: 'https://security.dept.ac.kr',
    is_pinned: true,
    created_at: new Date().toISOString(),
  },
];

const SEED_USER_NOTES: UserNote[] = [
  {
    note_id: 'note-1',
    user_id: 'u-active-1',
    content: '📌 오늘 업무 메모:\n- 14:00 입시 면접위원 사전 브리핑 참석\n- 수기 평가표 제출 상태 확인 및 검수',
    updated_at: new Date().toISOString(),
  },
];

const SEED_USER_TODOS: UserTodo[] = [
  {
    todo_id: 'todo-1',
    user_id: 'u-active-1',
    text: '입시 면접위원 오리엔테이션 자료 검토',
    completed: false,
    created_at: new Date().toISOString(),
  },
  {
    todo_id: 'todo-2',
    user_id: 'u-active-1',
    text: '학사 정보 시스템 성적 입력 상태 확인',
    completed: true,
    created_at: new Date().toISOString(),
  },
];

// Local Storage & DB3 SQLite Sync Helper Functions
function syncToDb3(action: string, payload: any) {
  if (typeof window === 'undefined') return;
  fetch('/api/portal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  }).catch((err) => console.error(`Failed DB3 sync [${action}]:`, err));
}

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const data = localStorage.getItem(`dept_portal_${key}`);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    console.error(`Error loading key ${key}:`, e);
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`dept_portal_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving key ${key}:`, e);
  }
}

export const StorageEngine = {
  async syncFromDb3(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const res = await fetch('/api/portal?action=get_all');
      const json = await res.json();
      if (json.success && json.data) {
        const { users, categories, public_links, system_tree, user_bookmarks, user_notes, user_todos } = json.data;
        if (users?.length) setStored('users', users);
        if (categories?.length) setStored('categories', categories);
        if (public_links?.length) setStored('public_links', public_links);
        if (system_tree?.length) setStored('system_tree', system_tree);
        if (user_bookmarks) setStored('user_bookmarks', user_bookmarks);
        if (user_notes) setStored('user_notes', user_notes);
        if (user_todos) setStored('user_todos', user_todos);
      }
    } catch (e) {
      console.error('Failed to sync from DB3:', e);
    }
  },

  // Users Storage
  getUsers(): User[] {
    return getStored<User[]>('users', SEED_USERS);
  },

  saveUsers(users: User[]): void {
    setStored('users', users);
    syncToDb3('save_users', users);
  },

  findUserByLoginId(loginId: string): User | undefined {
    const users = this.getUsers();
    return users.find((u) => u.login_id.toLowerCase() === loginId.toLowerCase());
  },

  findUserByEmail(email: string): User | undefined {
    const users = this.getUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  // Categories Storage
  getCategories(): Category[] {
    const list = getStored<Category[]>('categories', SEED_CATEGORIES);
    return list.sort((a, b) => a.order_index - b.order_index);
  },

  saveCategories(categories: Category[]): void {
    setStored('categories', categories);
    syncToDb3('save_categories', categories);
  },

  reorderCategories(categoryId: string, direction: 'UP' | 'DOWN'): void {
    const categories = this.getCategories();
    const index = categories.findIndex((c) => c.category_id === categoryId);
    if (index === -1) return;

    const targetIndex = direction === 'UP' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const temp = categories[index];
    categories[index] = categories[targetIndex];
    categories[targetIndex] = temp;

    categories.forEach((cat, idx) => {
      cat.order_index = idx + 1;
    });

    this.saveCategories(categories);
  },

  // Public Links Storage
  getPublicLinks(): PublicLink[] {
    const list = getStored<PublicLink[]>('public_links', SEED_PUBLIC_LINKS);
    return list.sort((a, b) => a.order_index - b.order_index);
  },

  savePublicLinks(links: PublicLink[]): void {
    setStored('public_links', links);
    syncToDb3('save_public_links', links);
  },

  reorderPublicLinks(draggedLinkId: string, targetLinkId: string): void {
    const links = this.getPublicLinks();
    const draggedIdx = links.findIndex((l) => l.link_id === draggedLinkId);
    const targetIdx = links.findIndex((l) => l.link_id === targetLinkId);
    if (draggedIdx === -1 || targetIdx === -1 || draggedIdx === targetIdx) return;

    const [item] = links.splice(draggedIdx, 1);
    links.splice(targetIdx, 0, item);

    links.forEach((l, idx) => {
      l.order_index = idx + 1;
    });

    this.savePublicLinks(links);
  },

  // System Tree Storage (Per User ID Isolated)
  getSystemTree(userId?: string): SystemTreeNode[] {
    const all = getStored<SystemTreeNode[]>('system_tree', []);
    
    // If no trees stored at all, seed default tree
    if (all.length === 0) {
      if (userId) {
        const seededUserTree = this.cloneTreeWithUserId(SEED_SYSTEM_TREE, userId);
        this.saveSystemTree(seededUserTree, userId);
        return seededUserTree;
      }
      return SEED_SYSTEM_TREE;
    }

    if (userId) {
      const userNodes = all.filter((n) => n.user_id === userId);
      if (userNodes.length > 0) {
        return userNodes.sort((a, b) => a.order_index - b.order_index);
      }
      // First time for this user: initialize user tree from SEED_SYSTEM_TREE
      const seededUserTree = this.cloneTreeWithUserId(SEED_SYSTEM_TREE, userId);
      this.saveSystemTree(seededUserTree, userId);
      return seededUserTree;
    }

    // Fallback: global nodes with no user_id or first seed
    const globalNodes = all.filter((n) => !n.user_id);
    return (globalNodes.length > 0 ? globalNodes : SEED_SYSTEM_TREE).sort((a, b) => a.order_index - b.order_index);
  },

  cloneTreeWithUserId(nodes: SystemTreeNode[], userId: string): SystemTreeNode[] {
    return nodes.map((node, idx) => ({
      ...node,
      node_id: `${node.node_id}-${userId}`,
      user_id: userId,
      order_index: idx + 1,
      children: node.children ? this.cloneTreeWithUserId(node.children, userId) : undefined,
    }));
  },

  saveSystemTree(tree: SystemTreeNode[], userId?: string): void {
    const all = getStored<SystemTreeNode[]>('system_tree', []);
    
    const applyUserIdRecursive = (nodes: SystemTreeNode[], targetUserId?: string): SystemTreeNode[] => {
      return nodes.map((n) => ({
        ...n,
        user_id: targetUserId || n.user_id,
        children: n.children ? applyUserIdRecursive(n.children, targetUserId) : undefined,
      }));
    };

    const formattedTree = userId ? applyUserIdRecursive(tree, userId) : tree;

    let updatedAll: SystemTreeNode[];
    if (userId) {
      updatedAll = [...all.filter((n) => n.user_id !== userId), ...formattedTree];
    } else {
      updatedAll = [...all.filter((n) => Boolean(n.user_id)), ...formattedTree];
    }

    setStored('system_tree', updatedAll);
    syncToDb3('save_system_tree', updatedAll);
  },

  reorderSystemTree(nodeId: string, direction: 'UP' | 'DOWN', userId?: string): void {
    const tree = this.getSystemTree(userId);

    const swapInList = (list: SystemTreeNode[]): boolean => {
      const idx = list.findIndex((n) => n.node_id === nodeId);
      if (idx !== -1) {
        const targetIdx = direction === 'UP' ? idx - 1 : idx + 1;
        if (targetIdx >= 0 && targetIdx < list.length) {
          const temp = list[idx];
          list[idx] = list[targetIdx];
          list[targetIdx] = temp;
          list.forEach((item, i) => {
            item.order_index = i + 1;
          });
          return true;
        }
      }
      for (const item of list) {
        if (item.children && swapInList(item.children)) return true;
      }
      return false;
    };

    if (swapInList(tree)) {
      this.saveSystemTree(tree, userId);
    }
  },

  dragAndDropSystemTree(draggedNodeId: string, targetNodeId: string, userId?: string): void {
    if (draggedNodeId === targetNodeId) return;
    const tree = this.getSystemTree(userId);

    let draggedNode: SystemTreeNode | null = null;

    // 1. Find and remove draggedNode from tree
    const removeFromTree = (list: SystemTreeNode[]): boolean => {
      const idx = list.findIndex((n) => n.node_id === draggedNodeId);
      if (idx !== -1) {
        draggedNode = list.splice(idx, 1)[0];
        return true;
      }
      for (const node of list) {
        if (node.children && removeFromTree(node.children)) return true;
      }
      return false;
    };

    removeFromTree(tree);
    if (!draggedNode) return;

    // 2. Insert draggedNode relative to targetNodeId
    const insertInTree = (list: SystemTreeNode[], parentId: string | null): boolean => {
      const idx = list.findIndex((n) => n.node_id === targetNodeId);
      if (idx !== -1) {
        const targetNode = list[idx];
        const itemToInsert = draggedNode!;

        // If targetNode is a folder (url is null) and itemToInsert is a link, add into folder children
        if (targetNode.url === null && itemToInsert.url !== null && targetNode.node_id !== itemToInsert.parent_id) {
          itemToInsert.parent_id = targetNode.node_id;
          if (!targetNode.children) targetNode.children = [];
          targetNode.children.push(itemToInsert);
        } else {
          // Insert as sibling before targetNode
          itemToInsert.parent_id = targetNode.parent_id || parentId;
          list.splice(idx, 0, itemToInsert);
        }
        return true;
      }

      for (const node of list) {
        if (node.children && insertInTree(node.children, node.node_id)) return true;
      }
      return false;
    };

    if (!insertInTree(tree, null)) {
      (draggedNode as SystemTreeNode).parent_id = null;
      tree.push(draggedNode);
    }

    // 3. Reassign order_index recursively
    const reindexRecursive = (list: SystemTreeNode[]) => {
      list.forEach((n, idx) => {
        n.order_index = idx + 1;
        if (n.children) reindexRecursive(n.children);
      });
    };
    reindexRecursive(tree);

    this.saveSystemTree(tree, userId);
  },

  // User Bookmarks Storage
  getUserBookmarks(userId: string): UserBookmark[] {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    return all.filter((bm) => bm.user_id === userId);
  },

  saveUserBookmarks(bookmarks: UserBookmark[]): void {
    setStored('user_bookmarks', bookmarks);
    syncToDb3('save_user_bookmarks', bookmarks);
  },

  addBookmark(userId: string, title: string, url: string, is_pinned = false): UserBookmark {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const newBookmark: UserBookmark = {
      bookmark_id: `bm-${Date.now()}`,
      user_id: userId,
      title,
      url,
      is_pinned,
      created_at: new Date().toISOString(),
    };
    all.unshift(newBookmark);
    this.saveUserBookmarks(all);
    return newBookmark;
  },

  toggleBookmarkPin(bookmarkId: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const updated = all.map((bm) => (bm.bookmark_id === bookmarkId ? { ...bm, is_pinned: !bm.is_pinned } : bm));
    this.saveUserBookmarks(updated);
  },

  updateBookmark(bookmarkId: string, title: string, url: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const updated = all.map((bm) => (bm.bookmark_id === bookmarkId ? { ...bm, title, url } : bm));
    this.saveUserBookmarks(updated);
  },

  deleteBookmark(bookmarkId: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const filtered = all.filter((bm) => bm.bookmark_id !== bookmarkId);
    this.saveUserBookmarks(filtered);
  },

  // User Notes Storage
  getUserNote(userId: string): string {
    const all = getStored<UserNote[]>('user_notes', SEED_USER_NOTES);
    const note = all.find((n) => n.user_id === userId);
    return note ? note.content : '';
  },

  saveUserNote(userId: string, content: string): void {
    const all = getStored<UserNote[]>('user_notes', SEED_USER_NOTES);
    const index = all.findIndex((n) => n.user_id === userId);
    if (index >= 0) {
      all[index] = { ...all[index], content, updated_at: new Date().toISOString() };
    } else {
      all.push({
        note_id: `note-${Date.now()}`,
        user_id: userId,
        content,
        updated_at: new Date().toISOString(),
      });
    }
    setStored('user_notes', all);
    syncToDb3('save_user_notes', all);
  },

  // User To-Do Checklist Storage
  getUserTodos(userId: string): UserTodo[] {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    return all.filter((t) => t.user_id === userId);
  },

  saveUserTodos(todos: UserTodo[]): void {
    setStored('user_todos', todos);
    syncToDb3('save_user_todos', todos);
  },

  addTodo(userId: string, text: string): UserTodo {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const newTodo: UserTodo = {
      todo_id: `todo-${Date.now()}`,
      user_id: userId,
      text,
      completed: false,
      created_at: new Date().toISOString(),
    };
    all.unshift(newTodo);
    this.saveUserTodos(all);
    return newTodo;
  },

  toggleTodo(todoId: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const updated = all.map((t) => (t.todo_id === todoId ? { ...t, completed: !t.completed } : t));
    this.saveUserTodos(updated);
  },

  updateTodo(todoId: string, text: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const updated = all.map((t) => (t.todo_id === todoId ? { ...t, text } : t));
    this.saveUserTodos(updated);
  },

  deleteTodo(todoId: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const filtered = all.filter((t) => t.todo_id !== todoId);
    this.saveUserTodos(filtered);
  },
};
