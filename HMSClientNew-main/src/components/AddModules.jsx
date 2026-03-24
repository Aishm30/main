import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Button,
  Typography,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CreateIcon from "@mui/icons-material/Create";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import Breadcrumb from "./Breadcrump";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/authSlice";

const AddModules = () => {
  const [module, setModule] = useState("");
  const [modules, setModules] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // ✅ Loading state

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);
  

  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const navigate = useNavigate();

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

  if (isTokenValid === false || !isAuthenticated || !role) {
    autoLogout();
  }
}, [isTokenValid, isAuthenticated, role, navigate]);

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/module/getModule`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "x-session-id": sessionId,
            },
          }
        );
        if (Array.isArray(response.data.moduleDetails)) {
          const moduleNames = response.data.moduleDetails.map((m) =>
            m.name.trim().toLowerCase()
          );
          setModules(moduleNames);
        }
      } catch (error) {
  const errorMessage = error.response?.data?.error || "Failed to fetch modules";
  console.error("Error fetching modules:", error);
  Swal.fire("Error", errorMessage, "error");
}

    };

    fetchModules();
  }, [token]);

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
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
            backgroundColor: "#ffffff",
            animation: "fadeIn 0.5s ease-in-out",
          }}
        >
          <Typography variant="h4" sx={{ color: "#d32f2f", fontWeight: 600 }}>
            🚫 Offline
          </Typography>
          <Typography variant="body1" color="text.secondary">
            You are currently offline. Please check your internet connection and try again.
          </Typography>
        </Card>
      </Box>
    );
  }

  const handleAddModule = async (e) => {
    e.preventDefault();
    const trimmedName = module.trim();

    if (!trimmedName) {
      setError("Module name is required.");
      Swal.fire({
        icon: "error",
        title: "Missing Module Name",
        text: "Please enter a module name.",
        confirmButtonColor: "#d33",
      });
      return;
    }

    if (modules.includes(trimmedName.toLowerCase())) {
      setError("Module name already exists.");
      Swal.fire({
        icon: "warning",
        title: "Duplicate Module",
        text: "Module name already exists.",
        confirmButtonColor: "#f39c12",
      });
      return;
    }

    try {
      setLoading(true); // ✅ Set loading true

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/module/addModule`,
        { name: trimmedName },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "x-session-id": sessionId,
          },
        }
      );

      setModules([...modules, trimmedName.toLowerCase()]);
      setModule("");
      setError("");

      Swal.fire({
  icon: "success",
  title: "Module Added",
  text: "Module added successfully!",
  showConfirmButton: true,
  confirmButtonText: "OK",
  confirmButtonColor: "#42a5f5",
});


    } catch (error) {
      let errorMsg = "Server error, please try again later.";
      if (
        error.response?.status === 409 ||
        error.response?.data?.error?.toLowerCase().includes("already")
      ) {
        errorMsg = "Module name already exists.";
      } else if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
      }

      setError(errorMsg);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMsg,
        confirmButtonColor: "#d33",
      });
    } finally {
      setLoading(false); // ✅ Reset loading
    }
  };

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
      <Breadcrumb />

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          px: 2,
          py: 2,
        }}
      >
        <Card
          sx={{
            width: "100%",
            maxWidth: 400,
            boxShadow: 6,
            borderRadius: 3,
            p: 3,
            position: "relative",
            overflow: "visible",
          }}
        >
          {/* Floating Create Icon - ABOVE the Card */}
          <Box
            sx={{
              position: "absolute",
              top: -28,
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: "#ffffff", // white background
              borderRadius: "50%",
              padding: 1.5,
              boxShadow: 3,
              zIndex: 2,
            }}
          >
            <CreateIcon sx={{ fontSize: 26, color: "#42a5f5" }} /> {/* pencil is blue */}
          </Box>
          <br />

          <CardContent>
            <Typography variant="h5" fontWeight="bold" textAlign="center" gutterBottom>
              Add Module
            </Typography>
            <form onSubmit={handleAddModule}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <TextField
                  label="Module Name"
                  fullWidth
                  variant="outlined"
                  value={module}
                  onChange={(e) => {
                    setModule(e.target.value);
                    setError("");
                  }}
                  error={!!error}
                  helperText={error}
                />
                <Button
                  variant="contained"
                  type="submit"
                  fullWidth
                  disabled={loading}
                  sx={{
                    backgroundColor: "#42a5f5",
                    color: "#fff",
                    fontWeight: "bold",
                    "&:hover": {
                      backgroundColor: "#1e88e5",
                    },
                  }}
                >
                  {loading ? "Adding..." : "Add Module"}
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>

      <Footer />
    </>
  );
};

export default AddModules;
