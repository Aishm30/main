import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  TextField,
  Button,
  Tabs,
  Tab,
  useMediaQuery,
  InputAdornment,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import axios from "axios";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";


const DeptRoleList = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userRole = useSelector((state) => state.auth.role);
  const [role, setRole] = useState(userRole);
  
  const [roles, setRoles] = useState([]);
  const [editDepartment, setEditDepartment] = useState(null);
  const [editRole, setEditRole] = useState(null);
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [newRoleName, setNewRoleName] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [searchTermDept, setSearchTermDept] = useState("");
  const [searchTermRole, setSearchTermRole] = useState("");
  const token = useSelector((state) => state.auth.token);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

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
  const dispatch = useDispatch();
  const navigate = useNavigate();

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

  useEffect(() => {
    fetchDepartments();
    fetchRoles();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/department/getDepartment`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.code === 200) setDepartments(res.data.departmentDetails);
    } catch {
      Swal.fire("Error", "Failed to fetch departments", "error");
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/role/getRole`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.code === 200) setRoles(res.data.roleDetails);
    } catch {
      Swal.fire("Error", "Failed to fetch roles", "error");
    }
  };

  const handleDelete = async (type, id) => {
    const confirmText = type === "department" ? "department" : "role";
    Swal.fire({
      title: "Are you sure?",
      text: `This ${confirmText} will be permanently deleted!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `${import.meta.env.VITE_API_BASE_URL}/${type}/delete${type === "department" ? "Department" : "Role"}/${id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          Swal.fire("Deleted!", `${confirmText} deleted.`, "success");
          type === "department" ? fetchDepartments() : fetchRoles();
        } catch {
          Swal.fire("Error", "Delete failed", "error");
        }
      }
    });
  };

  const handleUpdate = async (type, id, name) => {
    if (!name.trim()) {
      Swal.fire("Warning", `${type} name cannot be empty`, "warning");
      return;
    }

    try {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/${type}/edit${type === "department" ? "Department" : "Role"}/${id}`,
        { [`${type}Name`]: name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire("Success!", `${type} updated`, "success");
      if (type === "department") {
        setEditDepartment(null);
        fetchDepartments();
      } else {
        setEditRole(null);
        fetchRoles();
      }
    } catch {
      Swal.fire("Error", "Update failed", "error");
    }
  };

  const filteredDepartments = departments.filter((d) =>
    d.departmentName.toLowerCase().includes(searchTermDept.toLowerCase())
  );

  const filteredRoles = roles.filter((r) =>
    r.roleName.toLowerCase().includes(searchTermRole.toLowerCase())
  );

  if (!isOnline) {
    return (
      <Box sx={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#f5f5f5" }}>
        <Card sx={{ p: 4, maxWidth: 400, textAlign: "center" }}>
          <Typography variant="h5" color="error" fontWeight="bold">
            🚫 You're Offline
          </Typography>
          <Typography>Please connect to the internet</Typography>
        </Card>
      </Box>
    );
  }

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
      <Box sx={{ pt: 12, px: 3, maxWidth: 600, mx: "auto", minHeight: "100vh" , pb: 8}}>
        <Card sx={{ borderRadius: 1, boxShadow: 2 }}>
          <Tabs
            value={tabIndex}
            onChange={(e, newValue) => setTabIndex(newValue)}
            variant="fullWidth"
            sx={{ borderBottom: "1px solid #ddd", bgcolor: "#f5f5f5" }}
          >
            <Tab label="Department " />
            <Tab label="Role " />
          </Tabs>

          <CardContent>
            {tabIndex === 0 && (
              <>
                <Typography variant="h6" textAlign="center" fontWeight="bold" gutterBottom>
                  Department List
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  variant="outlined"
                  placeholder="Search Department..."
                  value={searchTermDept}
                  onChange={(e) => setSearchTermDept(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 3 },
                  }}
                  sx={{ mb: 2 }}
                />
                {filteredDepartments.map((dept) => (
                  <Box
                    key={dept._id}
                    sx={{
                      display: "flex",
                      flexDirection: isMobile ? "column" : "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      border: "1px solid #ddd",
                      px: 2,
                      py: 1,
                      mb: 1,
                      borderRadius: 1,
                      bgcolor: editDepartment === dept._id ? "#e0f2f1" : "#fff",
                    }}
                  >
                    {editDepartment === dept._id ? (
                      <>
                        <TextField
                          size="small"
                          value={newDepartmentName}
                          onChange={(e) => setNewDepartmentName(e.target.value)}
                          sx={{ flex: 1, mr: 2 }}
                        />
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleUpdate("department", dept._id, newDepartmentName)}
                        >
                          Update
                        </Button>
                      </>
                    ) : (
                      <>
                        <Typography>{dept.departmentName}</Typography>
                        <Box mt={isMobile ? 1 : 0}>
                          <IconButton
                            color="success"
                            onClick={() => {
                              setEditDepartment(dept._id);
                              setNewDepartmentName(dept.departmentName);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton color="error" onClick={() => handleDelete("department", dept._id)}>
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </>
                    )}
                  </Box>
                ))}
              </>
            )}

            {tabIndex === 1 && (
              <>
                <Typography variant="h6" textAlign="center" fontWeight="bold" gutterBottom>
                  Role List
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  variant="outlined"
                  placeholder="Search Role..."
                  value={searchTermRole}
                  onChange={(e) => setSearchTermRole(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 3 },
                  }}
                  sx={{ mb: 2 }}
                />
                {filteredRoles.map((role) => (
                  <Box
                    key={role._id}
                    sx={{
                      display: "flex",
                      flexDirection: isMobile ? "column" : "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      border: "1px solid #ddd",
                      px: 2,
                      py: 1,
                      mb: 1,
                      borderRadius: 1,
                      bgcolor: editRole === role._id ? "#f3e5f5" : "#fff",
                    }}
                  >
                    {editRole === role._id ? (
                      <>
                        <TextField
                          size="small"
                          value={newRoleName}
                          onChange={(e) => setNewRoleName(e.target.value)}
                          sx={{ flex: 1, mr: 2 }}
                        />
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleUpdate("role", role._id, newRoleName)}
                        >
                          Update
                        </Button>
                      </>
                    ) : (
                      <>
                        <Typography>{role.roleName}</Typography>
                        <Box mt={isMobile ? 1 : 0}>
                          <IconButton
                            color="success"
                            onClick={() => {
                              setEditRole(role._id);
                              setNewRoleName(role.roleName);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton color="error" onClick={() => handleDelete("role", role._id)}>
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </>
                    )}
                  </Box>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default DeptRoleList;
