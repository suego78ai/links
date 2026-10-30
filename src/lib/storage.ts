import { Category, PublicLink, SystemTreeNode, User, UserBookmark, UserNote, UserTodo, UserSystemAuth } from './types';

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
    created_at: new Date().toISOString(),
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

// Local Storage & DB3 SQLite Sync Helper Functions with Multi-URL Fallback
async function fetchPortalApi(endpoint: string, options?: RequestInit): Promise<any> {
  if (typeof window === 'undefined') return null;

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const origin = window.location.origin;

  // Candidate API endpoints depending on reverse proxy and basePath configuration
  const candidateUrls = [
    `/links${cleanEndpoint}`,
    cleanEndpoint,
    `${origin}/links${cleanEndpoint}`,
    `${origin}${cleanEndpoint}`,
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, options);
      if (res.ok) {
        const json = await res.json();
        return json;
      }
    } catch (e) {
      // Try next candidate url
    }
  }
  return null;
}

async function syncToDb3(action: string, payload: any): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const json = await fetchPortalApi('/api/portal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });

    if (json && json.success) {
      window.dispatchEvent(new CustomEvent('portal_data_synced', { detail: { action, payload } }));
      return true;
    }
  } catch (err) {
    console.error(`Failed DB3 sync [${action}]:`, err);
  }
  return false;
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

// Ensure user-isolated tree migration flag
if (typeof window !== 'undefined') {
  try {
    const hasIsolated = localStorage.getItem('dept_portal_user_tree_isolation_v2');
    if (!hasIsolated) {
      localStorage.removeItem('dept_portal_system_tree');
      localStorage.setItem('dept_portal_user_tree_isolation_v2', 'true');
    }
  } catch (e) {
    console.error('Failed to init user_tree isolation flag:', e);
  }
}

export const StorageEngine = {
  async syncFromDb3(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const json = await fetchPortalApi('/api/portal?action=get_all');
      if (json && json.success && json.data) {
        const { users, categories, public_links, system_tree, user_system_auth, user_bookmarks, user_notes, user_todos } = json.data;
        if (users !== undefined && users !== null) setStored('users', users);
        if (categories !== undefined && categories !== null) setStored('categories', categories);
        if (public_links !== undefined && public_links !== null) setStored('public_links', public_links);
        if (system_tree !== undefined && system_tree !== null) setStored('system_tree', system_tree);
        if (user_system_auth !== undefined && user_system_auth !== null) setStored('user_system_auth', user_system_auth);
        if (user_bookmarks !== undefined && user_bookmarks !== null) setStored('user_bookmarks', user_bookmarks);
        if (user_notes !== undefined && user_notes !== null) {
          const localNotes = getStored<UserNote[]>('user_notes', []);
          const serverNoteIds = new Set((user_notes as UserNote[]).map((n) => n.note_id));
          const unsyncedLocalNotes = localNotes.filter((n) => !serverNoteIds.has(n.note_id));
          const mergedNotes = [...(user_notes as UserNote[]), ...unsyncedLocalNotes];
          setStored('user_notes', mergedNotes);
        }
        if (user_todos !== undefined && user_todos !== null) setStored('user_todos', user_todos);

        window.dispatchEvent(new CustomEvent('portal_data_synced', { detail: { action: 'get_all' } }));
        return true;
      }
    } catch (e) {
      console.error('Failed to sync from DB3:', e);
    }
    return false;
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

  // Categories Storage (Public Common Portlet Categories)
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

  // Public Links Storage (Public Common Main Portlets)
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

  // System Tree Storage (사용자별 독립 개인 업무 시스템 트리 + 개인 로그인 자격증명)
  getSystemTree(userId?: string): SystemTreeNode[] {
    const rawTree = getStored<SystemTreeNode[]>('system_tree', []);

    // Flatten rawTree to access all nodes
    const flatNodes: SystemTreeNode[] = [];
    const flatten = (nodes: SystemTreeNode[]) => {
      for (const n of nodes) {
        flatNodes.push(n);
        if (n.children && n.children.length > 0) {
          flatten(n.children);
        }
      }
    };
    flatten(rawTree);

    if (userId) {
      // Find all nodes assigned to this user
      const userNodes = flatNodes.filter((n) => n.user_id === userId);
      // New users start with EMPTY tree
      if (userNodes.length === 0) {
        return [];
      }

      // Attach private auth credentials
      const authList = getStored<UserSystemAuth[]>('user_system_auth', []);
      const userAuthMap = new Map<string, UserSystemAuth>();
      authList
        .filter((a) => a.user_id === userId)
        .forEach((a) => userAuthMap.set(a.node_id, a));

      const buildUserTree = (parentId: string | null): SystemTreeNode[] => {
        return userNodes
          .filter((n) => (parentId === null ? !n.parent_id || n.parent_id === '' : n.parent_id === parentId))
          .map((n) => {
            const auth = userAuthMap.get(n.node_id);
            const children = buildUserTree(n.node_id);
            return {
              ...n,
              auth_id: auth ? auth.auth_id : (n.auth_id || null),
              auth_password: auth ? auth.auth_password : (n.auth_password || null),
              children: children.length > 0 ? children : undefined,
            };
          })
          .sort((a, b) => a.order_index - b.order_index);
      };

      return buildUserTree(null);
    }

    // Global tree (for admin without user_id)
    const globalNodes = flatNodes.filter((n) => !n.user_id);
    const buildGlobalTree = (parentId: string | null): SystemTreeNode[] => {
      return globalNodes
        .filter((n) => (parentId === null ? !n.parent_id || n.parent_id === '' : n.parent_id === parentId))
        .map((n) => {
          const children = buildGlobalTree(n.node_id);
          return {
            ...n,
            children: children.length > 0 ? children : undefined,
          };
        })
        .sort((a, b) => a.order_index - b.order_index);
    };

    return buildGlobalTree(null);
  },

  saveSystemTree(tree: SystemTreeNode[], userId?: string): void {
    const rawStored = getStored<SystemTreeNode[]>('system_tree', []);
    const flatStored: SystemTreeNode[] = [];
    const flatten = (nodes: SystemTreeNode[]) => {
      for (const n of nodes) {
        flatStored.push({ ...n, children: undefined });
        if (n.children && n.children.length > 0) {
          flatten(n.children);
        }
      }
    };
    flatten(rawStored);

    if (userId) {
      // 1. Tag all nodes in tree with userId and re-index
      const userFlatNodes: SystemTreeNode[] = [];
      const tagAndFlatten = (nodes: SystemTreeNode[], pId: string | null = null) => {
        nodes.forEach((n, idx) => {
          const nodeWithUser: SystemTreeNode = {
            ...n,
            user_id: userId,
            parent_id: pId,
            order_index: idx + 1,
          };
          userFlatNodes.push(nodeWithUser);
          if (n.children && n.children.length > 0) {
            tagAndFlatten(n.children, n.node_id);
          }
        });
      };
      tagAndFlatten(tree, null);

      // 2. Update private auth credentials for this user
      const authList = getStored<UserSystemAuth[]>('user_system_auth', []);
      const newAuths: UserSystemAuth[] = [];
      userFlatNodes.forEach((n) => {
        if (n.auth_id || n.auth_password) {
          newAuths.push({
            auth_key: `${userId}_${n.node_id}`,
            user_id: userId,
            node_id: n.node_id,
            auth_id: n.auth_id || null,
            auth_password: n.auth_password || null,
          });
        }
      });
      const filteredAuthList = authList.filter((a) => a.user_id !== userId);
      const updatedAuthList = [...filteredAuthList, ...newAuths];
      setStored('user_system_auth', updatedAuthList);
      syncToDb3('save_user_system_auth', { user_id: userId, auth_list: newAuths });

      // 3. Keep other users' and global nodes, replace this user's nodes
      const otherNodes = flatStored.filter((n) => n.user_id !== userId);
      const combined = [...otherNodes, ...userFlatNodes];

      // Build hierarchical tree to store
      const buildHierarchy = (nodes: SystemTreeNode[], parentId: string | null): SystemTreeNode[] => {
        return nodes
          .filter((n) => (parentId === null ? !n.parent_id || n.parent_id === '' : n.parent_id === parentId))
          .map((n) => {
            const children = buildHierarchy(nodes, n.node_id);
            return {
              ...n,
              children: children.length > 0 ? children : undefined,
            };
          })
          .sort((a, b) => a.order_index - b.order_index);
      };

      const updatedTree = buildHierarchy(combined, null);
      setStored('system_tree', updatedTree);
      syncToDb3('save_system_tree', { user_id: userId, tree });
    } else {
      // Global nodes
      const globalFlatNodes: SystemTreeNode[] = [];
      const flattenGlobal = (nodes: SystemTreeNode[], pId: string | null = null) => {
        nodes.forEach((n, idx) => {
          globalFlatNodes.push({ ...n, user_id: undefined, parent_id: pId, order_index: idx + 1 });
          if (n.children) flattenGlobal(n.children, n.node_id);
        });
      };
      flattenGlobal(tree);

      const userNodes = flatStored.filter((n) => Boolean(n.user_id));
      const combined = [...userNodes, ...globalFlatNodes];

      const buildHierarchy = (nodes: SystemTreeNode[], parentId: string | null): SystemTreeNode[] => {
        return nodes
          .filter((n) => (parentId === null ? !n.parent_id || n.parent_id === '' : n.parent_id === parentId))
          .map((n) => {
            const children = buildHierarchy(nodes, n.node_id);
            return {
              ...n,
              children: children.length > 0 ? children : undefined,
            };
          })
          .sort((a, b) => a.order_index - b.order_index);
      };

      const updatedTree = buildHierarchy(combined, null);
      setStored('system_tree', updatedTree);
      syncToDb3('save_system_tree', tree);
    }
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

  saveUserBookmarks(bookmarks: UserBookmark[], userId?: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const targetUserId = userId || (bookmarks.length > 0 ? bookmarks[0].user_id : undefined);

    if (targetUserId) {
      const updatedAll = [
        ...all.filter((b) => b.user_id !== targetUserId),
        ...bookmarks.filter((b) => b.user_id === targetUserId),
      ];
      setStored('user_bookmarks', updatedAll);
      syncToDb3('save_user_bookmarks', { user_id: targetUserId, bookmarks: bookmarks.filter((b) => b.user_id === targetUserId) });
    } else {
      setStored('user_bookmarks', bookmarks);
      syncToDb3('save_user_bookmarks', bookmarks);
    }
  },

  addBookmark(userId: string, title: string, url: string, is_pinned = false): UserBookmark {
    const userBookmarks = this.getUserBookmarks(userId);
    const newBookmark: UserBookmark = {
      bookmark_id: `bm-${Date.now()}`,
      user_id: userId,
      title,
      url,
      is_pinned,
      created_at: new Date().toISOString(),
    };
    const updated = [newBookmark, ...userBookmarks];
    this.saveUserBookmarks(updated, userId);
    return newBookmark;
  },

  toggleBookmarkPin(bookmarkId: string, userId?: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const target = all.find((b) => b.bookmark_id === bookmarkId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userBookmarks = this.getUserBookmarks(targetUserId);
    const updated = userBookmarks.map((bm) => (bm.bookmark_id === bookmarkId ? { ...bm, is_pinned: !bm.is_pinned } : bm));
    this.saveUserBookmarks(updated, targetUserId);
  },

  updateBookmark(bookmarkId: string, title: string, url: string, userId?: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const target = all.find((b) => b.bookmark_id === bookmarkId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userBookmarks = this.getUserBookmarks(targetUserId);
    const updated = userBookmarks.map((bm) => (bm.bookmark_id === bookmarkId ? { ...bm, title, url } : bm));
    this.saveUserBookmarks(updated, targetUserId);
  },

  deleteBookmark(bookmarkId: string, userId?: string): void {
    const all = getStored<UserBookmark[]>('user_bookmarks', SEED_USER_BOOKMARKS);
    const target = all.find((b) => b.bookmark_id === bookmarkId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userBookmarks = this.getUserBookmarks(targetUserId);
    const filtered = userBookmarks.filter((bm) => bm.bookmark_id !== bookmarkId);
    this.saveUserBookmarks(filtered, targetUserId);
  },

  // User Notes Storage
  getUserNotes(userId: string): UserNote[] {
    const all = getStored<UserNote[]>('user_notes', SEED_USER_NOTES);
    return all
      .filter((n) => n.user_id === userId)
      .map((n) => ({
        ...n,
        created_at: n.created_at || n.updated_at || new Date().toISOString(),
      }))
      .sort((a, b) => new Date(b.created_at || b.updated_at).getTime() - new Date(a.created_at || a.updated_at).getTime());
  },

  getUserNote(userId: string): string {
    const notes = this.getUserNotes(userId);
    return notes.length > 0 && typeof notes[0].content === 'string' ? notes[0].content : '';
  },

  addUserNote(
    userId: string,
    content: string,
    nodeId?: string | null,
    nodeTitle?: string | null
  ): UserNote {
    const userNotes = this.getUserNotes(userId);
    const now = new Date().toISOString();
    const newNote: UserNote = {
      note_id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      user_id: userId,
      node_id: nodeId || null,
      node_title: nodeTitle || null,
      content: content.trim(),
      created_at: now,
      updated_at: now,
    };
    const updated = [newNote, ...userNotes];
    this.saveUserNotes(updated, userId);
    return newNote;
  },

  updateUserNote(
    noteId: string,
    content: string,
    userId?: string,
    nodeId?: string | null,
    nodeTitle?: string | null
  ): void {
    const all = getStored<UserNote[]>('user_notes', SEED_USER_NOTES);
    const target = all.find((n) => n.note_id === noteId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userNotes = this.getUserNotes(targetUserId);
    const updated = userNotes.map((n) =>
      n.note_id === noteId
        ? {
            ...n,
            content: content.trim(),
            node_id: nodeId !== undefined ? nodeId : n.node_id,
            node_title: nodeTitle !== undefined ? nodeTitle : n.node_title,
            updated_at: new Date().toISOString(),
          }
        : n
    );
    this.saveUserNotes(updated, targetUserId);
  },

  deleteUserNote(noteId: string, userId?: string): void {
    const all = getStored<UserNote[]>('user_notes', SEED_USER_NOTES);
    const target = all.find((n) => n.note_id === noteId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userNotes = this.getUserNotes(targetUserId);
    const updated = userNotes.filter((n) => n.note_id !== noteId);
    this.saveUserNotes(updated, targetUserId);
  },

  saveUserNotes(notes: UserNote[], userId?: string): void {
    const all = getStored<UserNote[]>('user_notes', SEED_USER_NOTES);
    const targetUserId = userId || (notes.length > 0 ? notes[0].user_id : undefined);

    if (targetUserId) {
      const updatedAll = [
        ...all.filter((n) => n.user_id !== targetUserId),
        ...notes.filter((n) => n.user_id === targetUserId),
      ];
      setStored('user_notes', updatedAll);
      syncToDb3('save_user_notes', { user_id: targetUserId, notes: notes.filter((n) => n.user_id === targetUserId) });
    } else {
      setStored('user_notes', notes);
      syncToDb3('save_user_notes', notes);
    }
  },

  saveUserNote(userId: string, content: string, nodeId?: string | null, nodeTitle?: string | null): void {
    this.addUserNote(userId, content, nodeId, nodeTitle);
  },

  // User To-Do Checklist Storage
  getUserTodos(userId: string): UserTodo[] {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    return all.filter((t) => t.user_id === userId);
  },

  saveUserTodos(todos: UserTodo[], userId?: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const targetUserId = userId || (todos.length > 0 ? todos[0].user_id : undefined);

    if (targetUserId) {
      const updatedAll = [
        ...all.filter((t) => t.user_id !== targetUserId),
        ...todos.filter((t) => t.user_id === targetUserId),
      ];
      setStored('user_todos', updatedAll);
      syncToDb3('save_user_todos', { user_id: targetUserId, todos: todos.filter((t) => t.user_id === targetUserId) });
    } else {
      setStored('user_todos', todos);
      syncToDb3('save_user_todos', todos);
    }
  },

  addTodo(userId: string, text: string): UserTodo {
    const userTodos = this.getUserTodos(userId);
    const newTodo: UserTodo = {
      todo_id: `todo-${Date.now()}`,
      user_id: userId,
      text,
      completed: false,
      created_at: new Date().toISOString(),
    };
    const updated = [newTodo, ...userTodos];
    this.saveUserTodos(updated, userId);
    return newTodo;
  },

  toggleTodo(todoId: string, userId?: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const target = all.find((t) => t.todo_id === todoId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userTodos = this.getUserTodos(targetUserId);
    const updated = userTodos.map((t) => (t.todo_id === todoId ? { ...t, completed: !t.completed } : t));
    this.saveUserTodos(updated, targetUserId);
  },

  updateTodo(todoId: string, text: string, userId?: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const target = all.find((t) => t.todo_id === todoId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userTodos = this.getUserTodos(targetUserId);
    const updated = userTodos.map((t) => (t.todo_id === todoId ? { ...t, text } : t));
    this.saveUserTodos(updated, targetUserId);
  },

  deleteTodo(todoId: string, userId?: string): void {
    const all = getStored<UserTodo[]>('user_todos', SEED_USER_TODOS);
    const target = all.find((t) => t.todo_id === todoId);
    const targetUserId = userId || target?.user_id;
    if (!targetUserId) return;

    const userTodos = this.getUserTodos(targetUserId);
    const filtered = userTodos.filter((t) => t.todo_id !== todoId);
    this.saveUserTodos(filtered, targetUserId);
  },
};
