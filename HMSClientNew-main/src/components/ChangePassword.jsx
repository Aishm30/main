import React, { useState,useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import LockResetIcon from "@mui/icons-material/LockReset";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
} from "@mui/material";
import Swal from "sweetalert2";
import axios from "axios";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { logout } from "../redux/authSlice";

const ChangePassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState({
    sendOTP: false,
    verifyOTP: false,
    resetPassword: false,
  });
  const token = useSelector((state) => state.auth.token);
    const [isTokenValid, setIsTokenValid] = useState(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
     const role = useSelector((state) => state.auth.role);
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

  const showAlert = (icon, title, text) => {
    Swal.fire({
      icon,
      title,
      text,
      timer: 2000,
      showConfirmButton: false,
    });
  };

  const handleSendOTP = async () => {
    setLoading((prev) => ({ ...prev, sendOTP: true }));
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/staff/send-otp`,
        { staffEmailID: email },
        { withCredentials: true }
      );
      showAlert("success", "Success", response.data.message);
      setOtpSent(true);
      setResendDisabled(true);
      setTimeout(() => setResendDisabled(false), 60000);
    } catch (error) {
      showAlert("error", "Error", error.response?.data?.message || "Error sending OTP");
      setOtpSent(false);
    }
    setLoading((prev) => ({ ...prev, sendOTP: false }));
  };

  const handleVerifyOTP = async () => {
    setLoading((prev) => ({ ...prev, verifyOTP: true }));
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/staff/verify-otp`,
        { staffEmailID: email, otp },
        { withCredentials: true }
      );

      if (response.data.code === 200) {
        showAlert("success", "Verified", response.data.message);
        setOtpVerified(true);
      } else {
        showAlert("error", "Invalid", response.data.message);
        setOtp("");
        setOtpVerified(false);
      }
    } catch (error) {
      showAlert("error", "Error", error.response?.data?.message || "Invalid or expired OTP");
      setOtp("");
      setOtpVerified(false);
    }
    setLoading((prev) => ({ ...prev, verifyOTP: false }));
  };

  const handleResetPassword = async () => {
    if (newPassword !== confirmPassword) {
      showAlert("warning", "Mismatch", "Passwords do not match");
      return;
    }

    setLoading((prev) => ({ ...prev, resetPassword: true }));
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/staff/update-password`,
        { staffEmailID: email, newPassword, confirmPassword },
        { withCredentials: true }
      );

      showAlert("success", "Updated", response.data.message);

      // Reset state
      setEmail("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setOtpSent(false);
      setOtpVerified(false);
    } catch (error) {
      showAlert("error", "Error", error.response?.data?.message || "Error updating password");
    }
    setLoading((prev) => ({ ...prev, resetPassword: false }));
  };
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

  <Box
    display="flex"
    alignItems="center"
    justifyContent="center"
    minHeight="100vh"
    bgcolor="#f5f5f5"
    position="relative"
  >
    <Card
      sx={{
        width: 400,
        p: 3,
        pt: 6, // add extra top padding to make space for the floating icon
        boxShadow: 3,
        position: "relative",
        overflow: "visible",
      }}
    >
      {/* Floating Icon */}
      <Box
        sx={{
          position: "absolute",
          top: -32, // half of icon size (so it floats)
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
          boxShadow: 3,
        }}
      >
        <LockResetIcon sx={{ fontSize: 32 }} />
      </Box>

      <CardContent>
        <Typography variant="h5" align="center" gutterBottom>
          Reset Password
        </Typography>

        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          margin="normal"
        />

        {!otpSent && (
          <Button
            variant="contained"
            fullWidth
            onClick={handleSendOTP}
            disabled={loading.sendOTP}
            sx={{ mt: 2 }}
          >
            {loading.sendOTP ? <CircularProgress size={24} color="inherit" /> : "Send OTP"}
          </Button>
        )}

        {otpSent && !otpVerified && (
          <>
            <TextField
              label="Enter OTP"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              fullWidth
              margin="normal"
            />
            <Button
              variant="contained"
              fullWidth
              onClick={handleVerifyOTP}
              disabled={loading.verifyOTP}
              sx={{ mt: 2 }}
            >
              {loading.verifyOTP ? <CircularProgress size={24} color="inherit" /> : "Verify OTP"}
            </Button>

            <Button
              variant="outlined"
              fullWidth
              onClick={handleSendOTP}
              disabled={resendDisabled}
              sx={{ mt: 1 }}
            >
              {resendDisabled ? "Resend OTP (Wait)" : "Resend OTP"}
            </Button>
          </>
        )}

        {otpVerified && (
          <>
            <TextField
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                      {showNewPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="contained"
              fullWidth
              onClick={handleResetPassword}
              disabled={loading.resetPassword}
              sx={{ mt: 2 }}
            >
              {loading.resetPassword ? <CircularProgress size={24} color="inherit" /> : "Update Password"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  </Box>

  <Footer />
</>

  );
};

export default ChangePassword;
