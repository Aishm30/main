import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  TextField,
  Typography,
  Button,
  CircularProgress,
  MenuItem,
  Tabs,
  Tab,
  Paper,
  Divider,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import axios from "axios";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/authSlice";


const TabPanel = ({ children, value, index }) => (
  <div role="tabpanel" hidden={value !== index}>
    {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
  </div>
);

const AddDepartment = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [department, setDepartment] = useState("");
  const [customDepartment, setCustomDepartment] = useState("");
  const [role, setRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [error, setError] = useState("");
  const userRole = useSelector((state) => state.auth.role);
  const [roleError, setRoleError] = useState("");
  const [loadingDepartment, setLoadingDepartment] = useState(false);
  const [loadingRole, setLoadingRole] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);

  const predefinedDepartments = [
    "Neurology", "Radiology", "Gynaecology", "Dentistry", "Cardiology",
    "Hepatology", "Dermatology", "Pediatrics", "ENT","Urology",
    "Plastic & Reconstructive Surgery ","Other (Add New)"
  ];

  const predefinedRoles = [
    "Doctor", "Surgeon", "General Physician", "Anesthetist", "Dietitian / Nutritionist","Intern",
    "Nurse", "Receptionist", "Lab Tester", "Pharmacist", "Driver",
    "Ward Boy", "Cleaner", "Security", "Laundry Staff", "Catering Staff",
    "Other (Add New)"
  ];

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


  const handleAddDepartment = async () => {
    const value = department === "Other (Add New)" ? customDepartment.trim() : department;
    if (!value) {
      setError("Please select or enter a department");
      Swal.fire("Missing!", "Please select or enter a department", "warning");
      return;
    }
    setError("");
    setLoadingDepartment(true);
    try {
      const token = localStorage.getItem("token");
const sessionId = localStorage.getItem("sessionId");
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/department/addDepartment`,
        { departmentName: value },
        { headers: { Authorization: `Bearer ${token}`, 'x-session-id': sessionId, } }
      );
      if (res.data.code === 201) {
        Swal.fire("Success!", "Department added", "success");
        setDepartment(""); setCustomDepartment("");
      }
    } catch (error) {
  const backendMessage = error.response?.data?.error || "Failed to add department";
  Swal.fire("Error", backendMessage, "error");
}
 finally {
      setLoadingDepartment(false);
    }
  };

  const handleAddRole = async () => {
    const value = role === "Other (Add New)" ? customRole.trim() : role;
    if (!value) {
      setRoleError("Please select or enter a role");
      Swal.fire("Missing!", "Please select or enter a role", "warning");
      return;
    }
    setRoleError("");
    setLoadingRole(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/role/addRole`,
        { roleName: value },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.code === 201) {
        Swal.fire("Success!", "Role added", "success");
        setRole(""); setCustomRole("");
      }
    } catch {
      Swal.fire("Error", "This role already exists", "error");
    } finally {
      setLoadingRole(false);
    }
  };

  const handleTabChange = (_, newValue) => {
    setTabIndex(newValue);
    setError(""); setRoleError("");
  };

  if (!isOnline) {
    return (
      <Box sx={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Card sx={{ maxWidth: 400, p: 4, textAlign: "center" }}>
          <Typography variant="h4" sx={{ color: "#d32f2f" }}>🚫 Offline</Typography>
          <Typography>Please check your internet connection.</Typography>
        </Card>
      </Box>
    );
  }

  return (
    <>
      <Sidebar />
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
          mt: { xs: 10, sm: 12 },
          px: { xs: 2, sm: 4 },
          py: { xs: 4, md: 6 },
          minHeight: "100vh",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Box sx={{ width: "100%", maxWidth: 600 }}>
            <Paper elevation={3} sx={{ pt: 9, px: 4, pb: 5, borderRadius: 1, position: "relative" }}>
              {/* Floating icon */}
              <Box
                sx={{
                  position: "absolute",
                  top: "-35px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  bgcolor: "#1976d2",
                  borderRadius: "50%",
                  width: 65,
                  height: 65,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: 1,
                }}
              >
                {tabIndex === 0 ? (
                  <LocalHospitalIcon sx={{ fontSize: 32, color: "#fff" }} />
                ) : (
                  <PersonAddAlt1Icon sx={{ fontSize: 32, color: "#fff" }} />
                )}
              </Box>

              <Typography variant="h5" align="center" fontWeight="bold" gutterBottom>
                {tabIndex === 0 ? "Add Department" : "Add Role"}
              </Typography>

              {/* Tabs */}
              <Tabs
                value={tabIndex}
                onChange={handleTabChange}
                centered
                textColor="primary"
                indicatorColor="primary"
                sx={{ mb: 3 }}
              >
                <Tab label="Department" />
                <Tab label="Role" />
              </Tabs>

              <Divider sx={{ mb: 3 }} />

              {/* Tab Panels */}
              <TabPanel value={tabIndex} index={0}>
                <TextField
                  select
                  fullWidth
                  label="Select Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  error={!!error}
                  helperText={error}
                  sx={{ mb: 2 }}
                >
                  {predefinedDepartments.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </TextField>

                {department === "Other (Add New)" && (
                  <TextField
                    fullWidth
                    label="Enter New Department"
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                )}

                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleAddDepartment}
                  disabled={loadingDepartment}
                  sx={{
                    mt: 2,
                    py: 1.3,
                    fontWeight: "bold",
                    backgroundColor: "#1e88e5",
                    "&:hover": { backgroundColor: "#1565c0" },
                  }}
                >
                  {loadingDepartment ? <CircularProgress size={24} color="inherit" /> : "Add Department"}
                </Button>
              </TabPanel>

              <TabPanel value={tabIndex} index={1}>
                <TextField
                  select
                  fullWidth
                  label="Select Role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  error={!!roleError}
                  helperText={roleError}
                  sx={{ mb: 2 }}
                >
                  {predefinedRoles.map((r) => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </TextField>

                {role === "Other (Add New)" && (
                  <TextField
                    fullWidth
                    label="Enter New Role"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                )}

                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleAddRole}
                  disabled={loadingRole}
                  sx={{
                    mt: 2,
                    py: 1.3,
                    fontWeight: "bold",
                    backgroundColor: "#1e88e5",
                    "&:hover": { backgroundColor: "#1565c0" },
                  }}
                >
                  {loadingRole ? <CircularProgress size={24} color="inherit" /> : "Add Role"}
                </Button>
              </TabPanel>
            </Paper>
          </Box>
        </Box>
      </Box>
      <Footer />
    </>
  );
};

export default AddDepartment;
