import React, { useEffect, useState } from "react";
import {
  Box, Card, Typography, TextField, Button, CircularProgress, MenuItem
} from "@mui/material";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import EditIcon from "@mui/icons-material/Edit";
import { logout } from "../redux/authSlice";

const EditPatient = () => {
  const { id } = useParams();
  const token = useSelector((state) => state.auth.token);
    const [isTokenValid, setIsTokenValid] = useState(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
     const role = useSelector((state) => state.auth.role);
     const userRole = useSelector((state) => state.auth.role);
     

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

  const [patient, setPatient] = useState({
    name: "", mobile: "", age: "", gender: "",
    address: "", dob: "", email: "",
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id || !token) {
      Swal.fire("Error", "Missing patient ID or token", "error").then(() => navigate(-1));
      return;
    }

    const fetchPatient = async () => {
      setLoading(true);
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/patients/getPatients/${id}`;
        console.log("Fetching patient from:", url);
        const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
        console.log("Fetch response:", res.data);

        if (res.data.code !== 200) {
          Swal.fire("Error", res.data.message || "Failed to load patient data.", "error");
          navigate(-1);
          return;
        }

        const p = res.data.patient;
        setPatient({
          name: p.name || "", mobile: p.mobile || "", age: p.age || "",
          gender: p.gender || "", address: p.address || "",
          dob: p.dob ? new Date(p.dob).toISOString().split("T")[0] : "",
          email: p.email || "",
        });
      } catch (error) {
        console.error("Error fetching patient:", error);
        Swal.fire("Error", "Failed to load patient data.", "error");
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id, token, navigate]);

  const handleChange = (e) => {
    setPatient(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdate = async () => {
    if (!patient.name || !patient.mobile || !patient.age || !patient.gender) {
      Swal.fire("Warning", "Please fill all required fields.", "warning");
      return;
    }
    setUpdating(true);
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/patients/updatePatientById/${id}`;
      console.log("Updating patient at:", url);
      console.log("With data:", patient);

      const res = await axios.put(url, patient, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("Update response:", res.data);

      if (res.data.code === 200) {
        Swal.fire("Success", "Patient updated successfully!", "success").then(() =>
          navigate("/patientList")
        );
      } else {
        Swal.fire("Error", res.data.message || "Failed to update patient.", "error");
      }
    } catch (error) {
      console.error("Error updating patient:", error);
      Swal.fire("Error", "Failed to update patient.", "error");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!isOnline) {
      return (
        <>
          <Sidebar />
          <Header />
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
            <Card sx={{ maxWidth: 400, p: 4, borderRadius: 4, textAlign: "center" }}>
              <Typography variant="h4" gutterBottom sx={{ color: "#d32f2f", fontWeight: 600 }}>
                🚫 Offline
              </Typography>
              <Typography variant="body1" color="text.secondary">
                You are currently offline. Please check your internet connection and try again.
              </Typography>
            </Card>
          </Box>
          <Footer />
        </>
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

    <Box sx={{ maxWidth: 500, mx: "auto", mt: 15,mb:3, px: 2, position: "relative" }}>
      <Card sx={{ p: 4, borderRadius: 3, pt: 6, position: "relative", overflow: "visible" }}>
        {/* Floating Icon */}
        <Box
          sx={{
            position: "absolute",
            top: -32,            // half of icon's height to make it float
            left: "50%",
            transform: "translateX(-50%)",
            bgcolor: "#1976d2",
            color: "white",
            borderRadius: "50%",
            width: 64,
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: 3,       // optional: add shadow for floating effect
          }}
        >
          <EditIcon sx={{ fontSize: 32 }} />
        </Box>

        <Typography variant="h5" mb={3} align="center">Edit Patient</Typography>
        <TextField label="Name" name="name" value={patient.name} onChange={handleChange} fullWidth margin="normal" required />
       <TextField
  name="mobile"
  label="Mobile Number"
  value={patient.mobile}
  onChange={handleChange}
  inputProps={{
    maxLength: 10,
    inputMode: "numeric",
    pattern: "[0-9]*",
  }}
  onKeyPress={(e) => {
    if (!/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  }}
  required
  fullWidth
  margin="normal"
/>

        <TextField label="Age" name="age" type="number" value={patient.age} onChange={handleChange} fullWidth margin="normal" required />
        <TextField label="Gender" name="gender" select value={patient.gender} onChange={handleChange} fullWidth margin="normal" required >
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
        <TextField label="Date of Birth" name="dob" type="date" value={patient.dob} onChange={handleChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
        <TextField label="Email" name="email" type="email" value={patient.email} onChange={handleChange} fullWidth margin="normal" />
        <TextField label="Address" name="address" value={patient.address} onChange={handleChange} fullWidth margin="normal" />
        <Button variant="contained" color="primary" onClick={handleUpdate} fullWidth sx={{ mt: 2 }} disabled={updating}>
          {updating ? <CircularProgress size={24} /> : "Update Patient"}
        </Button>
      </Card>
    </Box>

    <Footer />
  </>
);
};

export default EditPatient;