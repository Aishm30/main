import React, { useRef, useState, useEffect} from 'react';
import {
  Box,
  Typography,
  useTheme,
  useMediaQuery,
  Grid,
  Card,
  Avatar,
  Divider,
  IconButton,
  Chip,
  Container,
  Stack,
} from '@mui/material';

// added verify token
import { useSelector, useDispatch } from 'react-redux';
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { toast } from 'react-toastify';

import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import BedIcon from '@mui/icons-material/Hotel';
import GroupIcon from '@mui/icons-material/Group';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PersonIcon from '@mui/icons-material/Person';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import SpaIcon from '@mui/icons-material/Spa';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import HearingIcon from '@mui/icons-material/Hearing';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import BiotechIcon from '@mui/icons-material/Biotech';
import ScienceIcon from '@mui/icons-material/Science';

import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import { logout } from "../redux/authSlice";

function Dashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const deptScrollRef = useRef(null);
  const doctorScrollRef = useRef(null);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);
  const userRole = useSelector((state) => state.auth.role);

  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine); // Online status

  // Handle offline/online event listeners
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
  const navigate = useNavigate();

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



  // 🚫 Block dashboard if offline
 if (!isOnline) {
  return (
    <Box
      sx={{
        height: '100vh',
        bgcolor: '#f0f2f5',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        px: 2,
      }}
    >
      <Card
        sx={{
          maxWidth: 400,
          width: '100%',
          textAlign: 'center',
          p: 4,
          borderRadius: 4,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          backgroundColor: '#ffffff',
          animation: 'fadeIn 0.5s ease-in-out',
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          sx={{ color: '#d32f2f', fontWeight: 600 }}
        >
          🚫 Offline
        </Typography>
        <Typography variant="body1" color="text.secondary">
          You are currently offline. Please check your internet connection and try again.
        </Typography>
      </Card>
    </Box>
  );
}

 

  const scroll = (direction, ref) => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const getDeptIcon = (dept) => {
    const icons = {
      Neurology: <MedicalServicesIcon fontSize="small" />,
      Radiology: <VaccinesIcon fontSize="small" />,
      Gynaecology: <LocalHospitalIcon fontSize="small" />,
      Dentistry: <MedicalInformationIcon fontSize="small" />,
      Cardiology: <FavoriteIcon fontSize="small" />,
      Hepatology: <MonitorHeartIcon fontSize="small" />,
      Dermatology: <SpaIcon fontSize="small" />,
      Pediatrics: <ChildCareIcon fontSize="small" />,
      ENT: <HearingIcon fontSize="small" />,
      Orthopaedics: <AccessibilityNewIcon fontSize="small" />,
      Oncology: <BiotechIcon fontSize="small" />,
      Urology: <ScienceIcon fontSize="small" />,
    };
    return icons[dept] || null;
  };

  const getDeptColor = (dept) => {
    const colors = {
      Neurology: '#3f51b5',
      Radiology: '#00897b',
      Gynaecology: '#c2185b',
      Dentistry: '#f57c00',
      Cardiology: '#d32f2f',
      Hepatology: '#388e3c',
      Dermatology: '#6a1b9a',
      Pediatrics: '#00796b',
      ENT: '#5d4037',
      Orthopaedics: '#6d4c41',
      Oncology: '#ad1457',
      Urology: '#00796b',
    };
    return colors[dept] || '#424242';
  };

  const departments = [
    'Neurology', 'Radiology', 'Gynaecology', 'Dentistry', 'Cardiology', 'Hepatology',
    'Dermatology', 'Pediatrics', 'ENT', 'Orthopaedics', 'Oncology', 'Urology'
  ];

  const stats = [
    { label: 'Total Patients', value: 122, icon: <PersonIcon />, color: '#1976d2' },
    { label: 'Available Beds', value: 38, icon: <BedIcon />, color: '#388e3c' },
    { label: 'Staff On Duty', value: 42, icon: <GroupIcon />, color: '#f57c00' },
    { label: 'Appointments Today', value: 27, icon: <EventAvailableIcon />, color: '#7b1fa2' },
  ];

  const doctors = [
    { name: 'Dr. Sinha', dept: 'Neurology', onDuty: true },
    { name: 'Dr. Joshi', dept: 'Gynaecology', onDuty: false },
    { name: 'Dr. Patil', dept: 'Cardiology', onDuty: false },
    { name: 'Dr. Rasha', dept: 'Dermatology', onDuty: true },
    { name: 'Dr. Sitara', dept: 'Hepatology', onDuty: false },
    { name: 'Dr. Deepak', dept: 'Pediatrics', onDuty: true },
    { name: 'Dr. Kapoor', dept: 'ENT', onDuty: true },
    { name: 'Dr. Meheta', dept: 'Radiology', onDuty: true },
    { name: 'Dr. Shawn', dept: 'Dentistry', onDuty: false },
    { name: 'Dr. Aryan', dept: 'Orthopaedics', onDuty: true },
    { name: 'Dr. Zara', dept: 'Oncology', onDuty: false },
    { name: 'Dr. Nikita', dept: 'Urology', onDuty: false },
  ];

 return (
  <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Header />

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

      <path
        d="M0,650 C360,600 1080,800 1440,700 L1440,1200 L0,1200 Z"
        fill="url(#wave1)"
        opacity="0.8"
        stroke="#42a5f5"
        strokeWidth="3"
      />
      <path
        d="M0,750 C400,700 1040,900 1440,800 L1440,1200 L0,1200 Z"
        fill="url(#wave2)"
        opacity="0.5"
        stroke="#29b6f6"
        strokeWidth="2"
      />
      <path
        d="M0,850 C400,800 1040,1000 1440,900 L1440,1200 L0,1200 Z"
        fill="url(#wave3)"
        opacity="0.4"
        stroke="#03a9f4"
        strokeWidth="2"
      />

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

      <g opacity="0.6">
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
        <ellipse cx="600" cy="770" rx="10" ry="30" fill="white" transform="rotate(45 600 770)" />
        <ellipse cx="350" cy="850" rx="8" ry="24" fill="white" transform="rotate(-30 350 850)" />
        <circle cx="900" cy="800" r="15" stroke="white" strokeWidth="2" fill="none" />
        <line x1="900" y1="800" x2="920" y2="840" stroke="white" strokeWidth="2" />
        <circle cx="920" cy="840" r="5" fill="white" />
        <rect x="1150" y="750" width="6" height="35" fill="white" />
        <circle cx="1153" cy="785" r="7" fill="white" />
        <path d="M100,750 L200,740 L300,760 L400,730 L500,750" stroke="white" strokeWidth="1.5" fill="none" />
        <path d="M900,750 L1000,740 L1100,760 L1200,730 L1300,750" stroke="white" strokeWidth="1.5" fill="none" />
        <path d="M600,850 L700,840 L800,860 L900,830 L1000,850" stroke="white" strokeWidth="1.5" fill="none" />
      </g>
    </Box>

    <Box sx={{ display: 'flex', flex: 1, flexDirection: { xs: 'column', md: 'row' } }}>
      <Sidebar />
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Stack spacing={6} alignItems="center">
          <Box textAlign="center" px={2}>
            <LocalHospitalIcon sx={{ fontSize: 60, color: '#1976d2', mb: 1 }} />
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Hospital Dashboard
            </Typography>
            <Typography variant="subtitle1" color="textSecondary">
              Monitor & Manage Your Hospital Efficiently
            </Typography>
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                maxWidth: 700,
                mx: 'auto',
                mt: 1,
                fontSize: { xs: '0.9rem', sm: '1rem' },
                lineHeight: 1.6,
              }}
            >
              View real-time hospital stats, department activity, and doctor duty status all in one place.
              Navigate easily and make faster decisions for smoother healthcare operations.
            </Typography>
          </Box>

          <Grid container spacing={3} columns={{ xs: 4, sm: 8, md: 12 }} justifyContent="center">
  {stats.map((item, idx) => (
    <Grid 
      key={idx}
      grid={{ xs: 4, sm: 4, md: 3 }} // ✅ ✅ ✅ new syntax!
    >
      <Card sx={{ p: 2, textAlign: 'center', borderTop: `5px solid ${item.color}`, borderRadius: 2 }}>
        <Avatar sx={{ mx: 'auto', bgcolor: item.color }}>{item.icon}</Avatar>
        <Typography variant="h6" mt={1}>{item.value}</Typography>
        <Typography variant="body2" color="textSecondary">{item.label}</Typography>
      </Card>
    </Grid>
  ))}
</Grid>





          <Box width="100%">
            <Typography variant="h5" fontWeight="bold" textAlign="center" mb={2}>Health Departments</Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <IconButton onClick={() => scroll('left', deptScrollRef)}><ArrowBackIosIcon /></IconButton>
              <Box
                ref={deptScrollRef}
                sx={{
                  display: 'flex',
                  gap: 2,
                  overflowX: 'auto',
                  py: 1,
                  px: 1,
                  width: '100%',
                  '&::-webkit-scrollbar': { display: 'none' },
                }}
              >
                {departments.map((name, idx) => (
                  <Card
                    key={idx}
                    sx={{
                      minWidth: { xs: 120, sm: 160 },
                      flexShrink: 0,
                      textAlign: 'center',
                      p: 2,
                    }}
                  >
                    <Avatar sx={{ bgcolor: getDeptColor(name), width: 56, height: 56, mx: 'auto' }}>
                      {getDeptIcon(name)}
                    </Avatar>
                    <Typography variant="subtitle1" mt={2}>{name}</Typography>
                  </Card>
                ))}
              </Box>
              <IconButton onClick={() => scroll('right', deptScrollRef)}><ArrowForwardIosIcon /></IconButton>
            </Box>
          </Box>

          <Box width="100%">
            <Typography variant="h5" fontWeight="bold" textAlign="center" mb={2}>Doctors On Duty</Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <IconButton onClick={() => scroll('left', doctorScrollRef)}><ArrowBackIosIcon /></IconButton>
              <Box
                ref={doctorScrollRef}
                sx={{
                  display: 'flex',
                  gap: 2,
                  overflowX: 'auto',
                  py: 1,
                  px: 1,
                  width: '100%',
                  '&::-webkit-scrollbar': { display: 'none' },
                }}
              >
                {doctors.map((doc, idx) => (
                  <Card
                    key={idx}
                    sx={{
                      minWidth: { xs: 160, sm: 180 },
                      flexShrink: 0,
                      p: 2,
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="subtitle1" fontWeight="bold">{doc.name}</Typography>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      {getDeptIcon(doc.dept)}
                      <Typography variant="body2" color="textSecondary">{doc.dept}</Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Chip
                      label={doc.onDuty ? 'On Duty' : 'Off Duty'}
                      size="small"
                      sx={{
                        bgcolor: doc.onDuty ? '#c8e6c9' : '#ffcdd2',
                        color: doc.onDuty ? '#2e7d32' : '#c62828',
                        fontWeight: 'bold',
                      }}
                    />
                  </Card>
                ))}
              </Box>
              <IconButton onClick={() => scroll('right', doctorScrollRef)}><ArrowForwardIosIcon /></IconButton>
            </Box>
          </Box>
        </Stack>
      </Container>
    </Box>
    <Footer />
  </Box>
);

}

export default Dashboard;
