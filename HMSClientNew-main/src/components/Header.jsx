import React from 'react';
import axios from 'axios';

import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Badge,
  Avatar,
  Box,
  Tooltip,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  Lock as LockIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  const sessionId = useSelector(state => state.auth.sessionId);

  const { user } = useSelector((state) => state.auth);
  const userInitial = user?.firstName?.charAt(0).toUpperCase() || '';

  const [anchorEl, setAnchorEl] = React.useState(null);
  const [notifAnchor, setNotifAnchor] = React.useState(null);
  const open = Boolean(anchorEl);
  const notifOpen = Boolean(notifAnchor);

  const notifications = [
    { type: 'new', text: 'New user registered: John Doe' },
    { type: 'update', text: 'Hospital ABC has been updated' },
    { type: 'alert', text: 'Subscription for Hospital XYZ is about to expire' }
  ];

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleNotifOpen = (event) => setNotifAnchor(event.currentTarget);
  const handleNotifClose = () => setNotifAnchor(null);

  const handleChangePassword = () => {
    navigate('/changePassword');
    handleMenuClose();
  };

  const handleLogout = async () => {
  

  try {
    // ✅ Call your backend logout API to terminate session in DB
    await axios.post(
      `${apiBaseUrl}/api/logout`,
      {sessionId, status: "logged_out",},
  
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    console.error('Error logging out from server:', error);
    // Even if server call fails, still clear local
  } finally {
    // ✅ Clear local Redux & storage
    dispatch(logout());
    // ✅ Redirect to home or login
    navigate('/');
  }
};

  return (
    <AppBar
      position="fixed"
      sx={{
        background: 'linear-gradient(to right, rgb(150,208,251), rgb(67, 151, 180))',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: 2,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Left (Empty for now - can add logo or title here later) */}
        <Box display="flex" alignItems="center">
          <Typography variant="h6" noWrap></Typography>
        </Box>

        {/* Right: Notifications and User Menu */}
        
        <Box display="flex" alignItems="center" gap={2}>
          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton color="inherit" onClick={handleNotifOpen}>
              <Badge badgeContent={notifications.length} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          <Menu anchorEl={notifAnchor} open={notifOpen} onClose={handleNotifClose}>
            {notifications.length > 0 ? (
              notifications.map((note, index) => (
                <MenuItem
                  key={index}
                  sx={{
                    color: note.type === 'alert' ? 'error.main' : 'text.primary',
                    fontSize: 14,
                  }}
                >
                  {note.text}
                </MenuItem>
              ))
            ) : (
              <MenuItem disabled>No notifications</MenuItem>
            )}
          </Menu>


          {/* User Avatar + Menu */}
          <Tooltip title="Account settings">
            <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
              <Avatar sx={{ bgcolor: '#ef5350' }}>{userInitial}</Avatar>
              <ExpandMoreIcon sx={{ color: 'white', ml: 1 }} />
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            PaperProps={{
              sx: { mt: 1.5, minWidth: 180 },
            }}
          >
            <MenuItem disabled>
              <Typography variant="subtitle2" noWrap>
                {user?.firstName} {user?.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                { ' - ' + (user?.role || 'User Role') }

              </Typography>
            </MenuItem>
            <MenuItem onClick={handleChangePassword}>
              <LockIcon sx={{ mr: 1 }} fontSize="small" />
              Change Password
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} fontSize="small" />
              Logout
            </MenuItem>
            
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;