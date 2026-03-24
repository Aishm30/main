import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Typography,
  TextField,
  Button,
  Card,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Avatar,
} from "@mui/material";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { logout } from '../redux/authSlice';

import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import EmailIcon from "@mui/icons-material/Email";
import PublishedWithChangesIcon from "@mui/icons-material/PublishedWithChanges";

function HospitalProfile() {
  const [formData, setFormData] = useState({
    hospitalName: "",
    hospitalAddress: "",
    hospitalPhone: "",
    hospitalMobile: "",
    hospitalEmail: "",
    tokenCapacity: "",
  });

  const [sms, setSms] = useState(false);
  const [whatsapp, setWhatsapp] = useState(false);
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);
  const [isTokenValid, setIsTokenValid] = useState(null);
   const [isOnline, setIsOnline] = useState(navigator.onLine); // Online status


  //OFFLINE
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
  const navigate = useNavigate();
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


  useEffect(() => {
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/profile/getprofile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "x-session-id": sessionId,
          },
        }
      );

      const { code, data, message } = res.data;

      if (code === 200 && data) {
        setFormData({
          hospitalName: data.hospitalName,
          hospitalAddress: data.hospitalAddress,
          hospitalPhone: data.hospitalPhone,
          hospitalMobile: data.hospitalMobile,
          hospitalEmail: data.hospitalEmail,
          tokenCapacity: data.tokenCapacity || "",
        });

       if (data.logo) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  setLogoPreview(`${baseUrl}/uploads/hospitallogo/${data.logo}`);
}

      } else if (code === 404) {
        Swal.fire({
          icon: "warning",
          title: "Not Found",
          text: message || "Hospital profile not found.",
          width: 300,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: message || "Something went wrong while fetching the profile.",
          width: 300,
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Failed to load",
        text:
          error?.response?.data?.message ||
          error.message ||
          "Unable to load profile data.",
        width: 300,
      });
    } finally {
      setLoading(false);
    }
  };

  fetchProfile();
}, []);


  const validate = () => {
    const errs = {};
    if (!formData.hospitalName.trim()) errs.hospitalName = "Required";
    if (!formData.hospitalAddress.trim()) errs.hospitalAddress = "Required";
    if (!/^\d{10}$/.test(formData.hospitalPhone)) errs.hospitalPhone = "Must be 10 digits";
    if (!/^\d{10}$/.test(formData.hospitalMobile)) errs.hospitalMobile = "Must be 10 digits";
    if (!formData.hospitalEmail.includes("@")) errs.hospitalEmail = "Must contain '@'";
    if (formData.tokenCapacity && isNaN(formData.tokenCapacity)) errs.tokenCapacity = "Must be a number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file && ["image/png", "image/jpeg"].includes(file.type)) {
      setLogo(file);
      setLogoPreview(URL.createObjectURL(file));
      setErrors({ ...errors, logo: "" });
    } else {
      Swal.fire({ icon: "error", title: "Invalid File", text: "Only PNG or JPG allowed", width: 300 });
      setErrors({ ...errors, logo: "Invalid file" });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if ((name === "hospitalPhone" || name === "hospitalMobile") && !/^\d{0,10}$/.test(value)) return;
    if (name === "tokenCapacity" && !/^\d*$/.test(value)) return;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      Swal.fire({ icon: "error", title: "Validation Error", text: "Please fix the errors", width: 300 });
      return;
    }

    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => formDataToSend.append(key, value));
    formDataToSend.append("sms", sms);
    formDataToSend.append("whatsapp", whatsapp);
    if (logo) formDataToSend.append("logo", logo);

    try {
  setLoading(true);

  const res = await axios.put(
    `${import.meta.env.VITE_API_BASE_URL}/profile/editprofile`,
    formDataToSend,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-session-id": sessionId,
      },
    }
  );

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: res.data.message || "Hospital profile updated successfully.",
    timer: 2000,
    showConfirmButton: false,
    width: 300,
  });
} catch (err) {
  let message = "Error updating profile";

  if (err.response) {
    // Backend responded with an error code
    message = err.response.data?.message || message;
  } else if (err.request) {
    // Request made but no response
    message = "No response from server. Check your network.";
  } else {
    // Something else went wrong
    message = err.message || message;
  }

  Swal.fire({
    icon: "error",
    title: "Update Failed",
    text: message,
    width: 300,
  });
} finally {
  setLoading(false);
}

  };

 const sendEmail = async () => {
  try {
    setEmailLoading(true);

    const res = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/profile/sendEmail`,
      {
        hospitalEmail: formData.hospitalEmail,
        hospitalName: formData.hospitalName,
        hospitalMobile: formData.hospitalMobile,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );

    Swal.fire({
      icon: "success",
      title: "Email Sent!",
      text: res.data.message || "Hospital details sent via email.",
      timer: 2000,
      showConfirmButton: false,
      width: 300,
    });
  } catch (err) {
    let message = "Could not send email.";

    if (err.response) {
      message = err.response.data?.message || message;
    } else if (err.request) {
      message = "No response from server. Check your network.";
    } else {
      message = err.message || message;
    }

    Swal.fire({
      icon: "error",
      title: "Email Failed",
      text: message,
      width: 300,
    });
  } finally {
    setEmailLoading(false);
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
      <Box sx={{ px: { xs: 2, sm: 4 }, py: 12, maxWidth: "600px", mx: "auto" }}>
        <Card
          sx={{
            pt: 7, px: { xs: 5, md: 6 }, pb: 6,
            position: "relative", overflow: "visible", boxShadow: 1,
          }}
        >
          {/* Centered Circular Icon */}
          <Box
            sx={{
              position: "absolute",
              top: "-30px",
              left: "50%",
              transform: "translateX(-50%)",
              bgcolor: "#1e88e5",
              borderRadius: "50%",
              width: 60,
              height: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: 3,
              zIndex: 2,
            }}
          >
            <PublishedWithChangesIcon sx={{ fontSize: 32, color: "#fff" }} />
          </Box>

          <Typography variant="h4" mb={4} align="center" fontWeight="bold">
            Update Hospital Profile
          </Typography>

          <form onSubmit={handleSubmit}>
            <Box display="flex" flexDirection="column" alignItems="center" gap={2} sx={{ width: "100%" }}>
              {["hospitalName", "hospitalPhone", "hospitalMobile", "hospitalEmail", "tokenCapacity", "hospitalAddress"].map((name) => (
                <TextField
                  key={name}
                  label={name.replace(/([A-Z])/g, " $1").trim()}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  fullWidth
                  sx={{ maxWidth: 500 }}
                />
              ))}

              <Grid
  container
  columns={{ xs: 4, sm: 8, md: 12 }}
  spacing={2}
  justifyContent="center"
  alignItems="center"
  sx={{ maxWidth: 500 }}
>
  <Grid sx={{ gridColumn: 'span 4', sm: { gridColumn: 'span 4' }, md: { gridColumn: 'span 3' } }}>
    <FormControlLabel
      control={<Checkbox checked={sms} onChange={() => setSms(!sms)} />}
      label="SMS Notifications"
    />
  </Grid>

  <Grid sx={{ gridColumn: 'span 4', sm: { gridColumn: 'span 4' }, md: { gridColumn: 'span 3' } }}>
    <FormControlLabel
      control={<Checkbox checked={whatsapp} onChange={() => setWhatsapp(!whatsapp)} />}
      label="WhatsApp"
    />
  </Grid>

  <Grid sx={{ gridColumn: 'span 4', sm: { gridColumn: 'span 4' }, md: { gridColumn: 'span 3' } }}>
    <Button variant="outlined" component="label" fullWidth>
      Upload Logo
      <input type="file" hidden accept="image/png, image/jpeg" onChange={handleLogoChange} />
    </Button>
  </Grid>

  <Grid sx={{ 
    gridColumn: 'span 4', 
    sm: { gridColumn: 'span 4' }, 
    md: { gridColumn: 'span 3' }, 
    textAlign: "center" 
  }}>
    {logoPreview && <Avatar src={logoPreview} sx={{ width: 60, height: 60, mx: "auto" }} />}
  </Grid>
</Grid>

<Grid container spacing={2} justifyContent="center" sx={{ maxWidth: 500 }}>
  <Grid sx={{ gridColumn: 'span 4', sm: { gridColumn: 'span 4' } }}>
    <Button
      type="submit"
      variant="contained"
      fullWidth
      disabled={loading}
      sx={{
        backgroundColor: "#1e88e5",
        color: "#fff",
        fontWeight: "bold",
        "&:hover": { backgroundColor: "lightblue" },
      }}
    >
      {loading ? <CircularProgress size={24} color="inherit" /> : "UPDATE"}
    </Button>
  </Grid>

  <Grid sx={{ gridColumn: 'span 4', sm: { gridColumn: 'span 4' } }}>
    <Button
      variant="outlined"
      fullWidth
      onClick={sendEmail}
      startIcon={<EmailIcon />}
      disabled={emailLoading}
      sx={{ fontWeight: "bold" }}
    >
      {emailLoading ? <CircularProgress size={24} /> : "SEND EMAIL"}
    </Button>
  </Grid>
</Grid>



            </Box>
          </form>
        </Card>
      </Box>
      <Footer />
    </>
  );
}

export default HospitalProfile;
