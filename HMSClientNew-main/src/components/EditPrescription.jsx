import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import Swal from "sweetalert2";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";

const EditPrescription = () => {
  const { prescriptionId } = useParams();
  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

  const [prescription, setPrescription] = useState({
    tabletName: "",
    dosage: "",
    instructions: "",
  });

  const [loading, setLoading] = useState(false);

  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);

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

  if (isTokenValid === false || !isAuthenticated || !role) {
    autoLogout();
  }
}, [isTokenValid, isAuthenticated, role, navigate]);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/prescriptions/prescriptions/${prescriptionId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.status === 200 && response.data?.prescription) {
          const {
            tabletName = "",
            dosageMg = "",
            description = "",
          } = response.data.prescription;

          setPrescription({
            tabletName: tabletName,
            dosage: dosageMg.toString(),
            instructions: description,
          });
        } else {
          throw new Error("Prescription not found or invalid response.");
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error Fetching Prescription",
          text: error?.response?.data?.message || error.message,
          confirmButtonColor: "#4c87af",
        });
      }
    };

    fetchPrescription();
  }, [prescriptionId, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPrescription((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!prescription.tabletName.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Medicine Name is required.",
        confirmButtonColor: "#4c87af",
      });
      return;
    }

    try {
      setLoading(true);

      await axios.put(
  `${import.meta.env.VITE_API_BASE_URL}/prescriptions/editPrescriptions/${prescriptionId}`,
  {
    tabletName: prescription.tabletName,
    dosageMg: Number(prescription.dosage),
    description: prescription.instructions,
  },
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);


      Swal.fire({
        icon: "success",
        title: "Prescription Updated!",
        showConfirmButton: false,
        timer: 1200,
      });

      setTimeout(() => navigate("/healthManagementList"), 1200);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error?.response?.data?.message || error.message,
        confirmButtonColor: "#4c87af",
      });
    } finally {
      setLoading(false);
    }
  };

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
            width: "100%",
            textAlign: "center",
            p: 4,
            borderRadius: 4,
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
            backgroundColor: "#ffffff",
            animation: "fadeIn 0.5s ease-in-out",
          }}
        >
          <Typography
            variant="h4"
            gutterBottom
            sx={{ color: "#d32f2f", fontWeight: 600 }}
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

  return (
    <>
    <Sidebar/>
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

      <Box sx={{ pt: 10, px: 2, maxWidth: 600, mx: "auto", minHeight: "90vh", pb: 6 }}>
        <Card sx={{ boxShadow: 4, borderRadius: 2 }}>
          <CardHeader
            title={
              <Typography variant="h5" align="center" fontWeight="bold">
                Edit Prescription
              </Typography>
            }
          />
          <Divider />
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3} direction="column">
  <Grid>
    <TextField
      fullWidth
      label="Medicine Name"
      name="tabletName"
      value={prescription.tabletName}
      onChange={handleChange}
      required
    />
  </Grid>

  <Grid>
    <TextField
      fullWidth
      label="Dosage (mg)"
      name="dosage"
      type="number"
      value={prescription.dosage}
      onChange={handleChange}
    />
  </Grid>

  <Grid>
    <TextField
      fullWidth
      multiline
      minRows={3}
      label="Instructions"
      name="instructions"
      value={prescription.instructions}
      onChange={handleChange}
    />
  </Grid>

  <Grid>
    <Box display="flex" justifyContent="space-between" gap={2}>
      <Button
        type="submit"
        variant="contained"
        disabled={loading}
        sx={{
          backgroundColor: "rgb(76, 135, 175)",
          "&:hover": { backgroundColor: "#3f729d" },
          fontWeight: "bold",
          height: 45,
          flex: 1,
        }}
      >
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          "Update Prescription"
        )}
      </Button>

      <Button
        variant="outlined"
        onClick={() => navigate("/healthManagementList")}
        sx={{
          fontWeight: "bold",
          height: 45,
          flex: 1,
          borderColor: "rgb(76, 135, 175)",
          color: "rgb(76, 135, 175)",
          "&:hover": {
            borderColor: "#3f729d",
            backgroundColor: "#f5f5f5",
          },
        }}
      >
        Cancel
      </Button>
    </Box>
  </Grid>
</Grid>

            </form>
          </CardContent>
        </Card>
      </Box>

      <Footer />
    </>
  );
};

export default EditPrescription;
