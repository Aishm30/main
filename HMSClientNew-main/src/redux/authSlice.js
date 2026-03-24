// src/authSlice.js
import { createSlice } from '@reduxjs/toolkit';
// modified initialState
const initialState = {
  isAuthenticated: !!localStorage.getItem("token"), // Check if token exists
  token: localStorage.getItem("token") || null,
  user: JSON.parse(localStorage.getItem("user")) || null,
  role: localStorage.getItem("role") || null, // Initialize role from localStorage
  sessionId: localStorage.getItem("sessionId") || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.role = action.payload.user.role;
      state.sessionId = action.payload.sessionId;

      // Store token, user, and role in localStorage for persistence
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('role', action.payload.user.role);
       localStorage.setItem('sessionId', action.payload.sessionId);
    },
    setUser: (state, action) => {
      state.user = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.role = null;
      state.isAuthenticated = false;
      state.sessionId = null;

      // Clear localStorage on logout
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
      localStorage.removeItem('sessionId'); 
    },
  },
});

export const { loginSuccess, setUser, logout } = authSlice.actions;
export default authSlice.reducer;
