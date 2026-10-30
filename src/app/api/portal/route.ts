import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db3';
import { User, Category, PublicLink, SystemTreeNode, UserBookmark, UserNote, UserTodo } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');

    if (action === 'get_all') {
      // 1. Users
      const userStmt = db.prepare('SELECT * FROM users');
      const users: User[] = [];
      while (userStmt.step()) {
        const row = userStmt.getAsObject();
        users.push({
          user_id: row.user_id as string,
          login_id: row.login_id as string,
          name: row.name as string,
          email: row.email as string,
          password_hash: row.password_hash ? (row.password_hash as string) : undefined,
          role: row.role as any,
          status: row.status as any,
          created_at: row.created_at as string,
          approved_at: row.approved_at ? (row.approved_at as string) : null,
        });
      }
      userStmt.free();

      // 2. Categories
      const catStmt = db.prepare('SELECT * FROM categories ORDER BY order_index ASC');
      const categories: Category[] = [];
      while (catStmt.step()) {
        const row = catStmt.getAsObject();
        categories.push({
          category_id: row.category_id as string,
          name: row.name as string,
          icon_name: row.icon_name as string,
          order_index: row.order_index as number,
        });
      }
      catStmt.free();

      // 3. Public Links
      const linkStmt = db.prepare('SELECT * FROM public_links ORDER BY order_index ASC');
      const public_links: PublicLink[] = [];
      while (linkStmt.step()) {
        const row = linkStmt.getAsObject();
        public_links.push({
          link_id: row.link_id as string,
          category_id: row.category_id as string,
          title: row.title as string,
          url: row.url as string,
          description: row.description as string,
          owner_tag: row.owner_tag as string,
          order_index: row.order_index as number,
        });
      }
      linkStmt.free();

      // 4. System Tree (All nodes preserving user_id)
      const treeStmt = db.prepare('SELECT * FROM system_tree ORDER BY order_index ASC');
      const rawTree: any[] = [];
      while (treeStmt.step()) {
        rawTree.push(treeStmt.getAsObject());
      }
      treeStmt.free();

      const buildTreeRecursive = (parentId: string | null): SystemTreeNode[] => {
        return rawTree
          .filter((n) => (parentId === null ? !n.parent_id || n.parent_id === '' : n.parent_id === parentId))
          .map((n) => {
            const children = buildTreeRecursive(n.node_id);
            return {
              node_id: n.node_id as string,
              user_id: n.user_id ? (n.user_id as string) : undefined,
              parent_id: (n.parent_id as string) || null,
              title: n.title as string,
              url: n.url ? (n.url as string) : null,
              order_index: n.order_index as number,
              auth_id: n.auth_id ? (n.auth_id as string) : null,
              auth_password: n.auth_password ? (n.auth_password as string) : null,
              children: children.length > 0 ? children : undefined,
            };
          })
          .sort((a, b) => a.order_index - b.order_index);
      };

      const system_tree: SystemTreeNode[] = buildTreeRecursive(null);

      // 4-1. User System Auth (Private credentials per node)
      let user_system_auth: any[] = [];
      try {
        const authStmt = db.prepare('SELECT * FROM user_system_auth');
        while (authStmt.step()) {
          user_system_auth.push(authStmt.getAsObject());
        }
        authStmt.free();
      } catch (e) {
        user_system_auth = [];
      }

      // 5. User Bookmarks
      const bmStmt = db.prepare('SELECT * FROM user_bookmarks ORDER BY created_at DESC');
      const user_bookmarks: UserBookmark[] = [];
      while (bmStmt.step()) {
        const row = bmStmt.getAsObject();
        user_bookmarks.push({
          bookmark_id: row.bookmark_id as string,
          user_id: row.user_id as string,
          title: row.title as string,
          url: row.url as string,
          is_pinned: Boolean(row.is_pinned),
          created_at: row.created_at as string,
        });
      }
      bmStmt.free();

      // 6. User Notes
      const noteStmt = db.prepare('SELECT * FROM user_notes ORDER BY created_at DESC');
      const user_notes: UserNote[] = [];
      while (noteStmt.step()) {
        const row = noteStmt.getAsObject();
        const updatedAt = (row.updated_at as string) || new Date().toISOString();
        const createdAt = (row.created_at as string) || updatedAt;
        user_notes.push({
          note_id: row.note_id as string,
          user_id: row.user_id as string,
          node_id: (row.node_id as string) || null,
          node_title: (row.node_title as string) || null,
          content: row.content as string,
          created_at: createdAt,
          updated_at: updatedAt,
        });
      }
      noteStmt.free();

      // 7. User Todos
      const todoStmt = db.prepare('SELECT * FROM user_todos ORDER BY created_at DESC');
      const user_todos: UserTodo[] = [];
      while (todoStmt.step()) {
        const row = todoStmt.getAsObject();
        user_todos.push({
          todo_id: row.todo_id as string,
          user_id: row.user_id as string,
          text: row.text as string,
          completed: Boolean(row.completed),
          created_at: row.created_at as string,
        });
      }
      todoStmt.free();

      return NextResponse.json({
        success: true,
        data: {
          users,
          categories,
          public_links,
          system_tree,
          user_system_auth,
          user_bookmarks,
          user_notes,
          user_todos,
        },
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid action parameter' });
  } catch (error: any) {
    console.error('API GET Portal error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getDb();
    const body = await req.json();
    const { action, payload } = body;

    if (action === 'save_users') {
      db.run('DELETE FROM users');
      const users: User[] = payload;
      for (const u of users) {
        db.run(
          'INSERT INTO users (user_id, login_id, name, email, password_hash, role, status, created_at, approved_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [u.user_id, u.login_id, u.name, u.email, u.password_hash || null, u.role, u.status, u.created_at, u.approved_at || null]
        );
      }
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === 'save_categories') {
      db.run('DELETE FROM categories');
      const categories: Category[] = payload;
      for (const c of categories) {
        db.run('INSERT INTO categories (category_id, name, icon_name, order_index) VALUES (?, ?, ?, ?)', [
          c.category_id,
          c.name,
          c.icon_name,
          c.order_index,
        ]);
      }
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === 'save_public_links') {
      db.run('DELETE FROM public_links');
      const links: PublicLink[] = payload;
      for (const l of links) {
        db.run(
          'INSERT INTO public_links (link_id, category_id, title, url, description, owner_tag, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [l.link_id, l.category_id, l.title, l.url, l.description, l.owner_tag, l.order_index]
        );
      }
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === 'save_system_tree') {
      const isObjectPayload = !Array.isArray(payload) && payload?.user_id;
      const targetUserId = isObjectPayload ? payload.user_id : null;
      const rawList = isObjectPayload ? (payload.tree || []) : (Array.isArray(payload) ? payload : (payload?.tree || []));

      if (targetUserId) {
        // Delete only this user's tree nodes
        db.run('DELETE FROM system_tree WHERE user_id = ?', [targetUserId]);
      } else {
        // Global / null user_id nodes
        db.run('DELETE FROM system_tree WHERE user_id IS NULL');
      }

      const saveNodeRecursive = (nodes: SystemTreeNode[], pId: string | null = null) => {
        for (const n of nodes) {
          const nodeUserId = targetUserId || n.user_id || null;
          db.run(
            'INSERT OR REPLACE INTO system_tree (node_id, user_id, parent_id, title, url, order_index, auth_id, auth_password) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
              n.node_id,
              nodeUserId,
              pId,
              n.title,
              n.url || null,
              n.order_index,
              n.auth_id || null,
              n.auth_password || null,
            ]
          );
          if (n.children && n.children.length > 0) {
            saveNodeRecursive(n.children, n.node_id);
          }
        }
      };

      saveNodeRecursive(rawList, null);
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === 'save_user_system_auth') {
      const targetUserId = payload.user_id;
      const authList = payload.auth_list || [];
      if (targetUserId) {
        db.run('DELETE FROM user_system_auth WHERE user_id = ?', [targetUserId]);
        for (const item of authList) {
          if (item.auth_id || item.auth_password) {
            const authKey = `${targetUserId}_${item.node_id}`;
            db.run(
              'INSERT OR REPLACE INTO user_system_auth (auth_key, user_id, node_id, auth_id, auth_password) VALUES (?, ?, ?, ?, ?)',
              [authKey, targetUserId, item.node_id, item.auth_id || null, item.auth_password || null]
            );
          }
        }
        saveDb(db);
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'save_user_bookmarks') {
      const isObjectPayload = !Array.isArray(payload) && payload?.user_id;
      const targetUserId = isObjectPayload ? payload.user_id : null;
      const bookmarks: UserBookmark[] = isObjectPayload ? (payload.bookmarks || []) : payload;

      if (targetUserId) {
        db.run('DELETE FROM user_bookmarks WHERE user_id = ?', [targetUserId]);
        for (const bm of bookmarks) {
          db.run(
            'INSERT INTO user_bookmarks (bookmark_id, user_id, title, url, is_pinned, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [bm.bookmark_id, targetUserId, bm.title, bm.url, bm.is_pinned ? 1 : 0, bm.created_at]
          );
        }
      } else {
        db.run('DELETE FROM user_bookmarks');
        for (const bm of bookmarks) {
          db.run(
            'INSERT INTO user_bookmarks (bookmark_id, user_id, title, url, is_pinned, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [bm.bookmark_id, bm.user_id, bm.title, bm.url, bm.is_pinned ? 1 : 0, bm.created_at]
          );
        }
      }
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === 'save_user_notes') {
      const isObjectPayload = !Array.isArray(payload) && payload?.user_id;
      const targetUserId = isObjectPayload ? payload.user_id : null;
      const notes: UserNote[] = isObjectPayload ? (payload.notes || []) : payload;

      if (targetUserId) {
        db.run('DELETE FROM user_notes WHERE user_id = ?', [targetUserId]);
        for (const n of notes) {
          const now = new Date().toISOString();
          const createdAt = n.created_at || n.updated_at || now;
          const updatedAt = n.updated_at || now;
          db.run('INSERT INTO user_notes (note_id, user_id, node_id, node_title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
            n.note_id,
            targetUserId,
            n.node_id || null,
            n.node_title || null,
            n.content,
            createdAt,
            updatedAt,
          ]);
        }
      } else {
        db.run('DELETE FROM user_notes');
        for (const n of notes) {
          const now = new Date().toISOString();
          const createdAt = n.created_at || n.updated_at || now;
          const updatedAt = n.updated_at || now;
          db.run('INSERT INTO user_notes (note_id, user_id, node_id, node_title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
            n.note_id,
            n.user_id,
            n.node_id || null,
            n.node_title || null,
            n.content,
            createdAt,
            updatedAt,
          ]);
        }
      }
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    if (action === 'save_user_todos') {
      const isObjectPayload = !Array.isArray(payload) && payload?.user_id;
      const targetUserId = isObjectPayload ? payload.user_id : null;
      const todos: UserTodo[] = isObjectPayload ? (payload.todos || []) : payload;

      if (targetUserId) {
        db.run('DELETE FROM user_todos WHERE user_id = ?', [targetUserId]);
        for (const t of todos) {
          db.run('INSERT INTO user_todos (todo_id, user_id, text, completed, created_at) VALUES (?, ?, ?, ?, ?)', [
            t.todo_id,
            targetUserId,
            t.text,
            t.completed ? 1 : 0,
            t.created_at,
          ]);
        }
      } else {
        db.run('DELETE FROM user_todos');
        for (const t of todos) {
          db.run('INSERT INTO user_todos (todo_id, user_id, text, completed, created_at) VALUES (?, ?, ?, ?, ?)', [
            t.todo_id,
            t.user_id,
            t.text,
            t.completed ? 1 : 0,
            t.created_at,
          ]);
        }
      }
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, message: 'Unknown action' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
