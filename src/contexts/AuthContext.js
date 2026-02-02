import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_URL =
  (process.env.REACT_APP_API_URL ||
    "https://bfcms-backend-production.up.railway.app") + "/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('bfcms_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password });
    const { token: newToken, user: userData } = response.data;
    localStorage.setItem('bfcms_token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (email, password, fullName, role = 'member') => {
    const response = await axios.post(`${API_URL}/auth/register`, {
      email,
      password,
      full_name: fullName,
      role
    });
    const { token: newToken, user: userData } = response.data;
    localStorage.setItem('bfcms_token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('bfcms_token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const hasRole = (allowedRoles) => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  // Office holder roles (not regular members)
  const officeHolderRoles = ['super_admin', 'chairperson', 'secretary', 'disciplinary', 'treasurer', 'inventory_officer', 'department_head'];
  
  const isOfficeHolder = () => hasRole(officeHolderRoles);
  const canManageMembers = () => hasRole(['super_admin', 'secretary', 'chairperson']);
  const canManageDisciplinary = () => hasRole(['super_admin', 'disciplinary', 'chairperson']);
  const canManageInventory = () => hasRole(['super_admin', 'inventory_officer']);
  const canManageNotices = () => hasRole(['super_admin', 'secretary', 'chairperson', 'department_head']);
  const canManageDocuments = () => hasRole(['super_admin', 'secretary', 'chairperson']);
  const canManageUsers = () => hasRole(['super_admin']);
  const canViewDisciplinary = () => hasRole(['super_admin', 'disciplinary', 'chairperson']);
  const canViewInventory = () => hasRole(['super_admin', 'inventory_officer', 'chairperson', 'treasurer']);
  const canViewDocuments = () => hasRole(['super_admin', 'secretary', 'chairperson', 'treasurer']);
  const canViewUserManagement = () => hasRole(['super_admin']);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      hasRole,
      isOfficeHolder,
      canManageMembers,
      canManageDisciplinary,
      canManageInventory,
      canManageNotices,
      canManageDocuments,
      canManageUsers,
      canViewDisciplinary,
      canViewInventory,
      canViewDocuments,
      canViewUserManagement
    }}>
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
