import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Button,
  Avatar,
  CircularProgress,
  Grid,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import Swal from "sweetalert2";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";

const CreateStaff = () => {
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    staffMobile: "",
    staffEmailID: "",
    roles: "",
    department: "",
    staffDOB: "",
    staffGender: "",
    staffDOA: "",
    staffAddress: "",
    staffPOD: "",
    bloodGroup: "",
    staffPhoto: null,
  });

  const [errors, setErrors] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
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
  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/department/getDepartment`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const allDepts = res.data.departmentDetails.map((d) => ({
        label: d.departmentName,
        value: d.departmentName,
      }));

      setDepartmentOptions(allDepts);
    } catch (error) {
      console.error("Department fetch failed:", error);
      Swal.fire("Error", "Failed to fetch departments", "error");
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/role/getRole`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const allRoles = res.data.roleDetails.map((r) => ({
        label: r.roleName,
        value: r.roleName,
      }));

      setRoleOptions(allRoles);
    } catch (error) {
      console.error("Role fetch failed:", error);
      Swal.fire("Error", "Failed to fetch roles", "error");
    }
  };

  fetchDepartments();
  fetchRoles();
}, [token]);


  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "staffMobile") {
      if (/^\d{0,10}$/.test(value)) {
        setFormData((prev) => ({ ...prev, staffMobile: value }));
      }
    } else if (name === "staffPhoto") {
      const file = files[0];
      if (!["image/jpeg", "image/png"].includes(file?.type)) {
        Swal.fire("Invalid File", "Only JPG and PNG allowed", "warning");
        return;
      }
      setFormData((prev) => ({ ...prev, staffPhoto: file }));
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName) newErrors.firstName = "Required";
    if (!formData.lastName) newErrors.lastName = "Required";
    if (!formData.staffMobile || !/^\d{10}$/.test(formData.staffMobile))
      newErrors.staffMobile = "Enter valid 10-digit mobile number";
    if (!formData.staffEmailID || !/\S+@\S+\.\S+/.test(formData.staffEmailID))
      newErrors.staffEmailID = "Enter valid email";
    if (!formData.roles) newErrors.roles = "Required";
    if (!formData.department) newErrors.department = "Required";
    if (!formData.staffDOB) newErrors.staffDOB = "Required";
    if (!formData.staffGender) newErrors.staffGender = "Required";
    if (!formData.staffDOA) newErrors.staffDOA = "Required";
    if (!formData.staffAddress) newErrors.staffAddress = "Required";
    if (!formData.bloodGroup) newErrors.bloodGroup = "Required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const foundErrors = validate();
    if (Object.keys(foundErrors).length) {
      setErrors(foundErrors);
      return;
    }

    setIsSubmitting(true);
    const payload = new FormData();
    Object.entries(formData).forEach(([k, v]) => v && payload.append(k, v));

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/staff/staffCreate`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.message?.includes("Mobile")) {
        setErrors((prev) => ({ ...prev, staffMobile: res.data.message }));
        Swal.fire("Warning", res.data.message, "warning");
      } else if (res.data.message?.includes("Email")) {
        setErrors((prev) => ({ ...prev, staffEmailID: res.data.message }));
        Swal.fire("Warning", res.data.message, "warning");
      } else {
        Swal.fire({
          icon: "success",
          title: "Staff created successfully",
          showConfirmButton: false,
          timer: 1500,
        }).then(() => {
          window.location.reload();
        });
      }
    } catch {
      Swal.fire("Error", "Failed to create staff", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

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

  return (
    <>
      <Header />
      <Sidebar/>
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
          py: { xs: 4, sm: 6, md: 15 },
          px: { xs: 2, sm: 3, md: 4 },
          maxWidth: { xs: "95%", sm: 500, md: 600 },
          mx: "auto",
        }}
      >
        <Card
          sx={{
            pt: 7,
            px: { xs: 2, sm: 5, md: 4 },
            pb: 5,
            position: "relative",
            overflow: "visible",
            boxShadow: 2,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -30,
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
              zIndex: 10,
            }}
          >
            <PersonAddIcon sx={{ color: "#fff", fontSize: 30 }} />
          </Box>

          <Typography variant="h5" textAlign="center" fontWeight="bold" mb={4}>
            Create Staff Member
          </Typography>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2} direction="column">
  {[
    ["firstName", "Staff First Name"],
    ["lastName", "Staff Last Name"],
    ["staffMobile", "Mobile Number"],
    ["staffEmailID", "Email"],
    ["staffPOD", "Place of Domicile"],
  ].map(([field, label]) => (
    <Grid key={field}>
      <TextField
        label={label}
        name={field}
        value={formData[field]}
        onChange={handleChange}
        fullWidth
        error={!!errors[field]}
        helperText={errors[field]}
      />
    </Grid>
  ))}

  <Grid>
    <TextField
      type="date"
      label="Date of Birth"
      name="staffDOB"
      value={formData.staffDOB}
      onChange={handleChange}
      fullWidth
      error={!!errors.staffDOB}
      helperText={errors.staffDOB}
      InputLabelProps={{ shrink: true }}
    />
  </Grid>

  <Grid>
    <TextField
      type="date"
      label="Date of Appointment"
      name="staffDOA"
      value={formData.staffDOA}
      onChange={handleChange}
      fullWidth
      error={!!errors.staffDOA}
      helperText={errors.staffDOA}
      InputLabelProps={{ shrink: true }}
    />
  </Grid>

  <Grid>
    <FormControl fullWidth error={!!errors.roles}>
      <InputLabel>Role</InputLabel>
      <Select
        name="roles"
        value={formData.roles}
        label="Role"
        onChange={handleChange}
      >
        {roleOptions.map((r) => (
          <MenuItem key={r.value} value={r.value}>
            {r.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  <Grid>
    <FormControl fullWidth error={!!errors.department}>
      <InputLabel>Department</InputLabel>
      <Select
        name="department"
        value={formData.department}
        label="Department"
        onChange={handleChange}
      >
        {departmentOptions.map((d) => (
          <MenuItem key={d.value} value={d.value}>
            {d.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  <Grid>
    <FormControl fullWidth error={!!errors.staffGender}>
      <InputLabel>Gender</InputLabel>
      <Select
        name="staffGender"
        value={formData.staffGender}
        label="Gender"
        onChange={handleChange}
      >
        {["Male", "Female", "Other", "Prefer not to say"].map((g) => (
          <MenuItem key={g} value={g}>
            {g}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  <Grid>
    <FormControl fullWidth error={!!errors.bloodGroup}>
      <InputLabel>Blood Group</InputLabel>
      <Select
        name="bloodGroup"
        value={formData.bloodGroup}
        label="Blood Group"
        onChange={handleChange}
      >
        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
          <MenuItem key={bg} value={bg}>
            {bg}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  <Grid>
    <TextField
      label="Staff Address"
      name="staffAddress"
      multiline
      rows={2}
      fullWidth
      value={formData.staffAddress}
      onChange={handleChange}
      error={!!errors.staffAddress}
      helperText={errors.staffAddress}
    />
  </Grid>

  <Grid>
    <Button variant="outlined" component="label" fullWidth>
      Upload Photo
      <input
        hidden
        type="file"
        name="staffPhoto"
        onChange={handleChange}
        accept="image/jpeg,image/png"
      />
    </Button>
  </Grid>

  {photoPreview && (
    <Grid display="flex" justifyContent="center">
      <Avatar src={photoPreview} sx={{ width: 60, height: 60 }} />
    </Grid>
  )}

  <Grid>
    <Button
      type="submit"
      variant="contained"
      fullWidth
      sx={{ py: 1.5, fontWeight: "bold" }}
      disabled={isSubmitting}
    >
      {isSubmitting ? (
        <CircularProgress size={24} color="inherit" />
      ) : (
        "Create Staff"
      )}
    </Button>
  </Grid>
</Grid>

          </form>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default CreateStaff;
