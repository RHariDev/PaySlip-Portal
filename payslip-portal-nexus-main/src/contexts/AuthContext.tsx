// import React, { createContext, useContext, useState, useEffect } from 'react';
// import axios from 'axios';

// export const api = axios.create({
//   baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
//   withCredentials: true, // 🔑 crucial! this sends sessionid cookie
// });

// interface User {
//   id: string;
//   name: string;
//   employeeNumber?: string;
//   username?: string;
//   isAdmin: boolean;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (credentials: any, isAdmin: boolean) => Promise<void>;
//   logout: () => void;
//   isLoading: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// // // Configure axios defaults
// // const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
// // axios.defaults.baseURL = API_BASE_URL;

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     // Check for existing session on app load
//     const savedUser = localStorage.getItem('payslip_user');
//     if (savedUser) {
//       setUser(JSON.parse(savedUser));
//     }
//     setIsLoading(false);
//   }, []);

//   const login = async (credentials: any, isAdmin: boolean) => {
//     try {
//       setIsLoading(true);
//       const endpoint = isAdmin ? '/admin-login/' : '/login/';
//       const response = await api.post(endpoint, credentials);
      
//       const userData: User = {
//         id: response.data.id || response.data.user_id,
//         name: response.data.employee?.name || response.data.name || response.data.username,
//         employeeNumber: response.data.employee?.empno || response.data.employee_number,
//         username: response.data.username,
//         isAdmin: isAdmin
//       };
      
//       setUser(userData);
//       localStorage.setItem('payslip_user', JSON.stringify(userData));
//       // localStorage.setItem('payslip_token', response.data.token || 'session_active');
      
//       // // Set axios authorization header
//       // if (response.data.token) {
//       //   axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
//       // }
//     } catch (error: any) {
//       throw new Error(error.response?.data?.message || 'Login failed');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const logout = () => {
//     setUser(null);
//     localStorage.removeItem('payslip_user');
//     // localStorage.removeItem('payslip_token');
//     // delete axios.defaults.headers.common['Authorization'];
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout, isLoading }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// ✅ Use a single `api` instance
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  withCredentials: true, // 🔑 crucial for sending sessionid cookie
});

interface User {
  id: string;
  name: string;
  employeeNumber?: string;
  username?: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (credentials: any, isAdmin: boolean) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // ✅ On mount, call backend to check if session is valid
    const checkSession = async () => {
      try {
        const response = await api.get('/me/');
        const data = response.data;

        if (data.success) {
          if (data.employee) {
            // Employee user
            const userData: User = {
              id: data.employee.id || '',
              name: data.employee.name || '',
              employeeNumber: data.employee.empno || '',
              username: data.employee.username || '',
              isAdmin: false,
            };
            setUser(userData);
          } else if (data.admin) {
            // Admin user
            const userData: User = {
              id: 'admin',
              name: 'Administrator',
              username: data.admin.username || 'admin',
              isAdmin: true,
            };
            setUser(userData);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        // Not authenticated, clear
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  const login = async (credentials: any, isAdmin: boolean) => {
    try {
      setIsLoading(true);
      const endpoint = isAdmin ? '/admin-login/' : '/login/';
      const response = await api.post(endpoint, credentials);

      if (response.data.success) {
        if (isAdmin) {
          // Admin login
          const userData: User = {
            id: 'admin',
            name: 'Administrator',
            username: 'admin',
            isAdmin: true
          };
          setUser(userData);
          localStorage.setItem('payslip_user', JSON.stringify(userData));
        } else {
          // Employee login
          const userData: User = {
            id: response.data.employee.id || '',
            name: response.data.employee.name || '',
            employeeNumber: response.data.employee.empno || '',
            username: response.data.employee.username || '',
            isAdmin: false
          };
          setUser(userData);
          localStorage.setItem('payslip_user', JSON.stringify(userData));
        }
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Call backend logout endpoint to clear session
      await api.post('/logout/');
    } catch (error) {
      // Continue with logout even if backend call fails
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('payslip_user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
