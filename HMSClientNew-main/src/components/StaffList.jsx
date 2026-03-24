import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  Typography,
  TextField,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import EmailIcon from '@mui/icons-material/Email';
import BadgeIcon from '@mui/icons-material/Badge';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Header from './Header';
import Footer from './Footer';
import Sidebar from "./Sidebar";
import { logout } from '../redux/authSlice';

const StaffList = () => {
  const [staffList, setStaffList] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [role, setRole] = useState(null);
  const userRole = useSelector((state) => state.auth.role);

  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);

   useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
    
        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
    
        return () => {
          window.removeEventListener("online", handleOnline);
          window.removeEventListener("offline", handleOffline);
        };
      }, []);
    
      // Handle token validation
    
      const dispatch = useDispatch();
      
      useEffect(() => {
      const verifySession = async () => {
        const token = localStorage.getItem('token');
        const sessionId = localStorage.getItem('sessionId');
    
        if (!token || !sessionId) {
          setIsTokenValid(false);
          return;
        }
    
        try {
          const response = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL}/api/verify-session`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'x-session-id': sessionId,
              },
            }
          );
    
          if (response.status === 200 && response.data.valid) {
            setIsTokenValid(true);
          } else {
            setIsTokenValid(false);
          }
        } catch (error) {
          console.log('Session verify failed:', error);
          setIsTokenValid(false);
        }
      };
    
      verifySession();
    }, []);
  
    
    // Show SweetAlert when unauthorized
    useEffect(() => {
      const autoLogout = async () => {
        const sessionId = localStorage.getItem('sessionId');
    
        if (sessionId) {
          try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/logout`, {
              sessionId, status: "terminated",
            });
            console.log("✅ Session terminated in DB.");
          } catch (error) {
            console.error(" Auto logout failed:", error);
          }
        }
    
        // Remove token & sessionId from local storage
        localStorage.removeItem('token');
        localStorage.removeItem('sessionId');
    
        dispatch(logout()); // Dispatch logout action to Redux store
    
        // Show SweetAlert
        Swal.fire({
          icon: 'warning',
          title: 'Unauthorized Access',
          text: 'You are not authorized. Please log in again.',
          confirmButtonText: 'Go to Login',
          confirmButtonColor: '#3085d6',
          allowOutsideClick: false,
          allowEscapeKey: false
        }).then(() => {
          navigate('/');
        });
      };
    
      if (isTokenValid === false || !isAuthenticated || !userRole) {
        autoLogout();
      }
    }, [isTokenValid, isAuthenticated, role, navigate]);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/staff/list`, {
          headers: { Authorization: `Bearer ${token}`, 'x-session-id': sessionId }
        });
        setStaffList(res.data.data);
        setFilteredStaff(res.data.data);
      } catch (err) {
        Swal.fire('Error', 'Failed to fetch staff list', 'error');
      }
    };

    fetchStaff();
  }, [token]);

  if (!isOnline) {
    return (
      <Box sx={{
        height: "100vh", bgcolor: "#f0f2f5",
        display: "flex", justifyContent: "center", alignItems: "center", px: 2
      }}>
        <Card sx={{
          maxWidth: 400, width: "100%", textAlign: "center", p: 4,
          borderRadius: 4, boxShadow: 3, backgroundColor: "#fff"
        }}>
          <Typography variant="h4" sx={{ color: "#d32f2f", fontWeight: 600 }}>
            🚫 Offline
          </Typography>
          <Typography color="text.secondary">
            You are offline. Check your connection and try again.
          </Typography>
        </Card>
      </Box>
    );
  }

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    const filtered = staffList.filter((s) => {
      const first = s.firstName?.toLowerCase() || "";
      const email = s.staffEmailID?.toLowerCase() || "";
      const mobile = s.staffMobile?.toString() || "";

      return (
        first.includes(value.toLowerCase()) ||
        email.includes(value.toLowerCase()) ||
        mobile.includes(value)
      );
    });

    setFilteredStaff(filtered);
  };

  const handleActionClick = (event, id) => {
    setSelectedStaffId(id);
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedStaffId(null);
  };

  const handleDelete = async (id) => {
    handleClose();
    Swal.fire({
      title: 'Are you sure?',
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6', cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/staff/delete/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setStaffList((prev) => prev.filter((s) => s._id !== id));
          setFilteredStaff((prev) => prev.filter((s) => s._id !== id));
          Swal.fire('Deleted!', 'Staff has been removed.', 'success');
        } catch {
          Swal.fire('Error', 'Failed to delete staff.', 'error');
        }
      }
    });
  };

  const handleSendEmail = async (staff) => {
    handleClose();
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/staff/sendEmail`,
        staff,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.code === 200) {
        Swal.fire('Success', 'Email sent successfully.', 'success');
      } else {
        Swal.fire('Error', 'Failed to send email.', 'error');
      }
    } catch {
      Swal.fire('Error', 'Failed to send email.', 'error');
    }
  };

  return (
    <>
      <Header />
      <Sidebar />
      <Box
        component="svg"
        viewBox="0 0 1440 1200"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: -1,
          pointerEvents: "none",
        }}
      >
        <defs>
          <linearGradient id="wave1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64b5f6" />
            <stop offset="100%" stopColor="#e3f2fd" />
          </linearGradient>
          <linearGradient id="wave2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4fc3f7" />
            <stop offset="100%" stopColor="#b3e5fc" />
          </linearGradient>
          <linearGradient id="wave3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#29b6f6" />
            <stop offset="100%" stopColor="#81d4fa" />
          </linearGradient>
        </defs>
      
        {/* Smooth layered waves */}
        <path
        d="M0,650 C360,600 1080,800 1440,700 L1440,1200 L0,1200 Z"
        fill="url(#wave1)"
        opacity="0.8"
        stroke="#42a5f5"   // subtle darker blue border
        strokeWidth="3"
      />
      <path
        d="M0,750 C400,700 1040,900 1440,800 L1440,1200 L0,1200 Z"
        fill="url(#wave2)"
        opacity="0.5"
        stroke="#29b6f6"   // matching tone for middle wave
        strokeWidth="2"
      />
      <path
        d="M0,850 C400,800 1040,1000 1440,900 L1440,1200 L0,1200 Z"
        fill="url(#wave3)"
        opacity="0.4"
        stroke="#03a9f4"   // slight variant for back wave
        strokeWidth="2"
      />
      
        {/* Bubbles - lots of scattered bubbles */}
        {[...Array(20)].map((_, i) => (
          <circle
            key={i}
            cx={Math.random() * 1440}
            cy={600 + Math.random() * 400}
            r={10 + Math.random() * 30}
            fill="white"
            opacity={0.05 + Math.random() * 0.1}
          />
        ))}
      
        {/* Medical icons & crosses scattered */}
        <g opacity="0.6">
          {/* Cross icons */}
      
            <rect x="76" y="670" width="12" height="36" fill="white" />
        <rect x="64" y="686" width="36" height="12" fill="white" />
          <rect x="250" y="680" width="15" height="45" fill="white" />
          <rect x="235" y="695" width="45" height="15" fill="white" />
      
             <rect x="1300" y="850" width="12" height="36" fill="white" />
        <rect x="1284" y="866" width="36" height="12" fill="white" />
      
      
          <rect x="400" y="720" width="10" height="30" fill="white" />
          <rect x="385" y="735" width="30" height="10" fill="white" />
      
          <rect x="750" y="700" width="12" height="36" fill="white" />
          <rect x="734" y="718" width="36" height="12" fill="white" />
      
          <rect x="1050" y="750" width="8" height="24" fill="white" />
          <rect x="1038" y="762" width="24" height="8" fill="white" />
      
          <rect x="600" y="900" width="10" height="30" fill="white" />
          <rect x="585" y="915" width="30" height="10" fill="white" />
      
          {/* Extra medical icons */}
          {/* Pills */}
          <ellipse cx="600" cy="770" rx="10" ry="30" fill="white" transform="rotate(45 600 770)" />
          <ellipse cx="350" cy="850" rx="8" ry="24" fill="white" transform="rotate(-30 350 850)" />
          {/* Stethoscope */}
          <circle cx="900" cy="800" r="15" stroke="white" strokeWidth="2" fill="none" />
          <line x1="900" y1="800" x2="920" y2="840" stroke="white" strokeWidth="2" />
          <circle cx="920" cy="840" r="5" fill="white" />
      
          {/* Thermometer */}
          <rect x="1150" y="750" width="6" height="35" fill="white" />
          <circle cx="1153" cy="785" r="7" fill="white" />
      
          {/* ECG lines repeated */}
          <path
            d="M100,750 L200,740 L300,760 L400,730 L500,750"
            stroke="white"
            strokeWidth="1.5"
            fill="none"
          />
          <path
        d="M900,750 L1000,740 L1100,760 L1200,730 L1300,750"
        stroke="white"
        strokeWidth="1.5"
        fill="none"
      />
      
          <path
            d="M600,850 L700,840 L800,860 L900,830 L1000,850"
            stroke="white"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      </Box>
      <Box
        sx={{
          pt: { xs: 4, sm: 6, md: 14 },
          px: { xs: 2, sm: 3, md: 4 },
          maxWidth: 1200,
          mx: "auto",
          pb: 8,
        }}
      >
        <Card
          sx={{
            pt: 7, px: { xs: 2, sm: 5, md: 4 }, pb: 5,
            position: "relative", overflow: "visible", boxShadow: 2,
          }}
        >
          <Box
            sx={{
              position: "absolute", top: -30, left: "50%",
              transform: "translateX(-50%)",
              bgcolor: "#1e88e5", borderRadius: "50%",
              width: 60, height: 60, display: "flex",
              alignItems: "center", justifyContent: "center",
              boxShadow: 3, zIndex: 10,
            }}
          >
            <BadgeIcon sx={{ color: "#fff", fontSize: 30 }} />
          </Box>

          <Typography variant="h5" align="center" fontWeight="bold" mb={3}>
            Staff List
          </Typography>

          <TextField
            variant="outlined"
            placeholder="Search by name, mobile, or email"
            value={searchTerm}
            onChange={handleSearch}
            fullWidth
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              sx: { borderRadius: 3 },
            }}
            sx={{ mb: 3 }}
          />

          <Box sx={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#e0f7fa' }}>
                  {['Code', 'Name', 'Mobile', 'Email', 'Gender', 'Role', 'Dept', 'Photo', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: 8, textAlign: 'center' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map((s) => (
                  <tr key={s._id} style={{ borderBottom: '1px solid #ccc' }}>
                    <td align="center">{s.staffCode}</td>
                    <td align="center">{s.firstName} {s.lastName}</td>
                    <td align="center">{s.staffMobile}</td>
                    <td align="center">{s.staffEmailID}</td>
                    <td align="center">{s.staffGender}</td>
                    <td align="center">{s.roles}</td>
                    <td align="center">{s.department}</td>
                    <td align="center">
                      {s.staffPhoto ? (
                        <Avatar
                          src={`${import.meta.env.VITE_API_BASE_URL}/uploads/staffPhoto/${s.staffPhoto}`}
                          sx={{ width: 40, height: 40, mx: 'auto' }}
                        />
                      ) : 'N/A'}
                    </td>
                    <td align="center">
                      <IconButton onClick={(e) => handleActionClick(e, s._id)}>
                        <MoreVertIcon />
                      </IconButton>
                      <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl) && selectedStaffId === s._id}
                        onClose={handleClose}
                      >
                        <MenuItem onClick={() => {
                          handleClose();
                          navigate(`/editStaff/${s._id}`);
                        }}>
                          <EditIcon sx={{ color: "#1e88e5", mr: 1 }} /> Edit
                        </MenuItem>
                        <MenuItem onClick={() => handleDelete(s._id)}>
                          <DeleteIcon sx={{ color: "#d32f2f", mr: 1 }} /> Delete
                        </MenuItem>
                        <MenuItem onClick={() => handleSendEmail(s)}>
                          <EmailIcon sx={{ color: "#00796b", mr: 1 }} /> Send Email
                        </MenuItem>
                        <MenuItem onClick={() => {
                          handleClose();
                          if (!s._id) {
                            Swal.fire("Error", "Staff ID not found", "error");
                            return;
                          }
                          navigate(`/staffCard/${s._id}`);
                        }}>
                          <BadgeIcon sx={{ color: "#6a1b9a", mr: 1 }} /> View Card
                        </MenuItem>
                      </Menu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default StaffList;
