import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography,
  Divider,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ListIcon from "@mui/icons-material/List";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";

import { Navigate } from "react-router-dom";
// import Breadcrumb from "./Breadcrump";
//import Layout from "./Layout";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/authSlice";


const ModuleList = () => {
  const [modules, setModules] = useState([]);
  const [editModule, setEditModule] = useState("");
  const [newModuleName, setNewModuleName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const role = useSelector((state) => state.auth.role);
    const token = useSelector((state) => state.auth.token);
    const sessionId = useSelector((state) => state.auth.sessionId);
  
    const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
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

  if (isTokenValid === false || !isAuthenticated || !role) {
    autoLogout();
  }
}, [isTokenValid, isAuthenticated, role, navigate]);

  // Fetch modules
  useEffect(() => {
    const fetchModules = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/module/getModule`,
          {
            headers: { Authorization: `Bearer ${token}`,"x-session-id": sessionId },
            
          }
        );
        if (
          response.data.code === 200 &&
          Array.isArray(response.data.moduleDetails)
        ) {
          setModules(response.data.moduleDetails);
        } else {
          Swal.fire("Error", "Unexpected response format", "error");
        }
      } catch (error) {
        Swal.fire("Error", "Failed to fetch modules", "error");
      }
    };

    if (isOnline) {
      fetchModules();
    }
  }, [token, isOnline]);

  // ✅ Updated: Handle module delete with confirmation
  const handleDelete = async (name) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete the module "${name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/module/deleteModule`,
          {
            data: { name },
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setModules(modules.filter((module) => module.name !== name));
        if (editModule === name) {
          setEditModule("");
          setNewModuleName("");
        }
        Swal.fire("Deleted!", "Module deleted successfully.", "success");
      } catch {
        Swal.fire("Error", "Failed to delete module", "error");
      }
    }
  };

  // Handle module edit
  const handleEdit = async () => {
    setIsUpdating(true);
    try {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/module/editModule`,
        {
          oldName: editModule,
          newName: newModuleName,
        },
        { headers: { Authorization: `Bearer ${token}`, "x-session-id": sessionId  } }
      );
      setModules(
        modules.map((module) =>
          module.name === editModule
            ? { ...module, name: newModuleName }
            : module
        )
      );
      setEditModule("");
      setNewModuleName("");
      Swal.fire("Updated!", "Module updated successfully.", "success");
    } catch {
      Swal.fire("Error", "Failed to update module", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  // Offline UI
  if (!isOnline) {
    return (
      <Box
        sx={{
          height: "100vh",
          bgcolor: "#f0f2f5",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          px: 2,
        }}
      >
        <Card
          sx={{
            maxWidth: 400,
            textAlign: "center",
            p: 4,
            borderRadius: 4,
            boxShadow: 3,
            backgroundColor: "#ffffff",
          }}
        >
          <Typography variant="h4" sx={{ color: "#d32f2f", fontWeight: 600 }}>
            🚫 Offline
          </Typography>
          <Typography variant="body1" color="text.secondary">
            You are currently offline. Please check your internet connection.
          </Typography>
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

      <Box sx={{ px: 2, pt: 14, pb: 8, maxWidth: "900px", mx: "auto" }}>
        <Container maxWidth="sm" sx={{ textAlign: "center" }}>
          <Box sx={{ position: "relative", mb: 4 }}>
            <Box
              sx={{
                position: "absolute",
                top: -35,
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "#42a5f5",
                borderRadius: "50%",
                padding: 1.5,
                boxShadow: 3,
                zIndex: 2,
              }}
            >
              <ListIcon sx={{ fontSize: 26, color: "#fff" }} />
            </Box>

            <Card sx={{ pt: 5, borderRadius: 3, boxShadow: 4 }}>
              <CardContent>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  Module List
                </Typography>

                <Divider sx={{ my: 2 }} />

                {modules.length === 0 ? (
                  <Typography color="text.secondary">
                    No modules available
                  </Typography>
                ) : (
                  <List disablePadding>
                    {modules.map((module) => (
                      <ListItem
                        key={module._id}
                        sx={{
                          backgroundColor: "#f9f9f9",
                          borderRadius: 2,
                          mb: 1.5,
                          px: 2,
                          boxShadow: 1,
                          transition: "all 0.3s ease",
                          "&:hover": {
                            backgroundColor: "#e3f2fd",
                            transform: "scale(1.01)",
                            boxShadow: 3,
                          },
                        }}
                        secondaryAction={
                          <Stack direction="row" spacing={1}>
                            <IconButton
                              edge="end"
                              aria-label="edit"
                              onClick={() => {
                                setEditModule(module.name);
                                setNewModuleName(module.name);
                              }}
                            >
                              <EditIcon color="primary" />
                            </IconButton>
                            <IconButton
                              edge="end"
                              aria-label="delete"
                              onClick={() => handleDelete(module.name)}
                            >
                              <DeleteIcon color="error" />
                            </IconButton>
                          </Stack>
                        }
                      >
                        <ListItemText primary={module.name} />
                      </ListItem>
                    ))}
                  </List>
                )}

                {editModule && (
                  <Box mt={4}>
                    <TextField
                      fullWidth
                      label="New Module Name"
                      value={newModuleName}
                      onChange={(e) => setNewModuleName(e.target.value)}
                    />
                    <Button
                      fullWidth
                      sx={{ mt: 2 }}
                      variant="contained"
                      color="primary"
                      onClick={handleEdit}
                      disabled={isUpdating}
                    >
                      {isUpdating ? "Updating..." : "Update Module"}
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        </Container>
      </Box>

      <Footer />
    </>
  );
};

export default ModuleList;
