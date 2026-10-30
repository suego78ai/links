export type UserRole = 'ADMIN' | 'USER';
export type UserStatus = 'INVITED' | 'PENDING' | 'ACTIVE' | 'BLOCKED' | 'REJECTED';

export interface User {
  user_id: string;
  login_id: string;
  name: string;
  email: string;
  password_hash?: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  approved_at?: string | null;
}

export interface Category {
  category_id: string;
  name: string;
  icon_name: string;
  order_index: number;
}

export interface PublicLink {
  link_id: string;
  category_id: string;
  title: string;
  url: string;
  description: string;
  owner_tag: string;
  order_index: number;
}

export interface SystemTreeNode {
  node_id: string;
  user_id?: string;
  parent_id: string | null;
  title: string;
  url: string | null; // null if folder
  order_index: number;
  auth_id?: string | null;
  auth_password?: string | null;
  children?: SystemTreeNode[];
}

export interface UserBookmark {
  bookmark_id: string;
  user_id: string;
  title: string;
  url: string;
  is_pinned: boolean;
  created_at: string;
}

export interface UserNote {
  note_id: string;
  user_id: string;
  node_id?: string | null;
  node_title?: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface UserTodo {
  todo_id: string;
  user_id: string;
  text: string;
  completed: boolean;
  created_at: string;
}

export interface UserSystemAuth {
  auth_key: string;
  user_id: string;
  node_id: string;
  auth_id: string | null;
  auth_password: string | null;
}
