'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserRole, UserStatus } from '@/lib/types';
import { StorageEngine } from '@/lib/storage';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  login: (loginId: string, passwordHash: string) => { success: boolean; message: string; user?: User };
  signup: (loginId: string, name: string, email: string, passwordHash: string) => { success: boolean; message: string; isAutoApproved?: boolean };
  setPasswordForInvited: (loginId: string, email: string, newPasswordHash: string) => { success: boolean; message: string; user?: User };
  logout: () => void;
  switchDemoUser: (target: 'ADMIN' | 'ACTIVE_USER' | 'INVITED_USER' | 'PENDING_USER' | 'GUEST') => void;
  refreshUsers: () => User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = () => {
    const savedUser = localStorage.getItem('dept_portal_session');
    if (savedUser) {
      try {
        const parsed: User = JSON.parse(savedUser);
        const latest = StorageEngine.findUserByLoginId(parsed.login_id);
        if (latest) {
          setCurrentUser(latest);
          localStorage.setItem('dept_portal_session', JSON.stringify(latest));
        } else {
          setCurrentUser(parsed);
        }
      } catch (e) {
        console.error('Failed to parse saved session', e);
      }
    }
  };

  useEffect(() => {
    refreshSession();
    setIsLoading(false);

    // Sync fresh data from SQLite3 DB3 file database
    StorageEngine.syncFromDb3().then(() => {
      refreshSession();
    });

    const handleDataSynced = () => {
      refreshSession();
    };

    window.addEventListener('portal_data_synced', handleDataSynced);
    return () => {
      window.removeEventListener('portal_data_synced', handleDataSynced);
    };
  }, []);

  const refreshUsers = (): User[] => {
    return StorageEngine.getUsers();
  };

  const login = (loginId: string, passwordHash: string) => {
    const user = StorageEngine.findUserByLoginId(loginId);
    if (!user) {
      return { success: false, message: '존재하지 않는 아이디입니다.' };
    }

    if (user.status === 'INVITED') {
      return {
        success: false,
        message: '사전 등록된 계정입니다. [최초 비밀번호 설정] 페이지에서 비밀번호를 생성해 주세요.',
        user,
      };
    }

    if (user.status === 'PENDING') {
      return { success: false, message: '가입 승인 대기 상태입니다. 관리자 승인 후 이용 가능합니다.' };
    }

    if (user.status === 'BLOCKED') {
      return { success: false, message: '보안 또는 인사이동 사유로 접근이 차단된 계정입니다.' };
    }

    if (user.status === 'REJECTED') {
      return { success: false, message: '가입 신청이 거부된 계정입니다.' };
    }

    if (user.password_hash !== passwordHash) {
      return { success: false, message: '비밀번호가 일치하지 않습니다.' };
    }

    // Success login
    setCurrentUser(user);
    localStorage.setItem('dept_portal_session', JSON.stringify(user));
    return { success: true, message: '로그인되었습니다.', user };
  };

  const signup = (loginId: string, name: string, email: string, passwordHash: string) => {
    const existingId = StorageEngine.findUserByLoginId(loginId);
    if (existingId) {
      return { success: false, message: '이미 존재하는 아이디입니다.' };
    }

    const existingEmail = StorageEngine.findUserByEmail(email);
    if (existingEmail) {
      return { success: false, message: '이미 등록된 이메일 주소입니다.' };
    }

    const isAutoApproved = email.trim().toLowerCase().endsWith('@inhatc.ac.kr');
    const users = StorageEngine.getUsers();
    const newUser: User = {
      user_id: `u-${Date.now()}`,
      login_id: loginId,
      name,
      email,
      password_hash: passwordHash,
      role: 'USER',
      status: isAutoApproved ? 'ACTIVE' : 'PENDING',
      created_at: new Date().toISOString(),
      approved_at: isAutoApproved ? new Date().toISOString() : null,
    };

    users.push(newUser);
    StorageEngine.saveUsers(users);

    return {
      success: true,
      message: isAutoApproved
        ? '@inhatc.ac.kr 공식 이메일 인증으로 계정이 자동 승인(ACTIVE)되었습니다. 바로 로그인하실 수 있습니다.'
        : '가입 신청이 완료되었습니다. 관리자 승인 후 로그인하실 수 있습니다.',
      isAutoApproved,
    };
  };

  const setPasswordForInvited = (loginId: string, email: string, newPasswordHash: string) => {
    const users = StorageEngine.getUsers();
    const index = users.findIndex(
      (u) => u.login_id.toLowerCase() === loginId.toLowerCase() && u.email.toLowerCase() === email.toLowerCase()
    );

    if (index === -1) {
      return { success: false, message: '일치하는 사전 등록 ID 및 이메일 정보를 찾을 수 없습니다.' };
    }

    const user = users[index];
    if (user.status !== 'INVITED') {
      return { success: false, message: `이미 비밀번호가 설정되었거나 상태가 [${user.status}] 인 계정입니다.` };
    }

    // Update user status to ACTIVE and set password
    const updatedUser: User = {
      ...user,
      password_hash: newPasswordHash,
      status: 'ACTIVE',
      approved_at: new Date().toISOString(),
    };

    users[index] = updatedUser;
    StorageEngine.saveUsers(users);

    setCurrentUser(updatedUser);
    localStorage.setItem('dept_portal_session', JSON.stringify(updatedUser));

    return {
      success: true,
      message: '비밀번호가 성공적으로 설정되었으며, 정상 승인(ACTIVE) 처리되었습니다.',
      user: updatedUser,
    };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('dept_portal_session');
  };

  const switchDemoUser = (target: 'ADMIN' | 'ACTIVE_USER' | 'INVITED_USER' | 'PENDING_USER' | 'GUEST') => {
    if (target === 'GUEST') {
      logout();
      return;
    }

    const users = StorageEngine.getUsers();
    let found: User | undefined;

    if (target === 'ADMIN') {
      found = users.find((u) => u.role === 'ADMIN');
    } else if (target === 'ACTIVE_USER') {
      found = users.find((u) => u.role === 'USER' && u.status === 'ACTIVE');
    } else if (target === 'INVITED_USER') {
      found = users.find((u) => u.status === 'INVITED');
    } else if (target === 'PENDING_USER') {
      found = users.find((u) => u.status === 'PENDING');
    }

    if (found) {
      setCurrentUser(found);
      localStorage.setItem('dept_portal_session', JSON.stringify(found));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isLoading,
        login,
        signup,
        setPasswordForInvited,
        logout,
        switchDemoUser,
        refreshUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
