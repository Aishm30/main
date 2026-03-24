import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  Grid,
  TextField,
  Button,
  Typography,
  CircularProgress,
  MenuItem,
  Container,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";

const EditStaff = () => {
  const { staffID } = useParams();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const token = useSelector((state) => state.auth.token);

  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);
    const [isTokenValid, setIsTokenValid] = useState(null);
    const userRole = useSelector((state) => state.auth.role);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const role = useSelector((state) => state.auth.role);

  const [roleOptions, setRoleOptions] = useState([]);
  
  const [deptOptions, setDeptOptions] = useState([]);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    staffMobile: "",
    staffEmailID: "",
    staffGender: "",
    roles: "",
    department: "",
  });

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

  // Fetch roles and departments
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const fetchOptions = async () => {
      try {
        const [roleRes, deptRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/role/getRole`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/department/getDepartment`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setRoleOptions(roleRes.data.roleDetails || []);
        setDeptOptions(deptRes.data.departmentDetails || []);
      } catch {
        Swal.fire("Error", "Failed to fetch roles/departments", "error");
      }
    };

    fetchOptions();
  }, []);

  // Fetch staff
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Session Expired", "Please login again.", "warning");
      navigate("/login");
      return;
    }

    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/staff/staffID/${staffID}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const data = res.data.data;
        setStaff(data);

        return axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/staff/staffByCode/${data.staffCode}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      })
      .then((res2) => {
        const d = res2.data.data;
        setFormData({
          firstName: d.firstName || "",
          lastName: d.lastName || "",
          staffMobile: d.staffMobile || "",
          staffEmailID: d.staffEmailID || "",
          staffGender: d.staffGender || "",
          roles: d.roles || "",
          department: d.department || "",
        });
        setLoading(false);
      })
      .catch(() => {
        Swal.fire("Error", "Failed to fetch staff data", "error");
        setLoading(false);
      });
  }, [staffID, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Session Expired", "Please login again.", "warning");
      return;
    }

    try {
      const form = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        form.append(key, val);
      });

      const res = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/staff/updateByCode/${staff?.staffCode}`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.code === 200) {
        Swal.fire("Updated", "Staff updated successfully", "success");
        navigate("/StaffList");
      } else {
        Swal.fire("Error", res.data.message, "error");
      }
    } catch {
      Swal.fire("Error", "Update failed", "error");
    }
  };

  if (loading)
    return (
      <Box display="flex" justifyContent="center" mt={5}>
        <CircularProgress />
      </Box>
    );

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

      <Container maxWidth="sm" sx={{ mt: 15, mb: 5 }}>
        <Box sx={{ position: "relative" }}>
          {/* Floating Icon */}
          <Box
            sx={{
              position: "absolute",
              top: -30,
              left: "50%",
              transform: "translateX(-50%)",
              bgcolor: "#1976d2",
              borderRadius: "50%",
              width: 60,
              height: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              boxShadow: 3,
            }}
          >
            <EditIcon sx={{ color: "#fff", fontSize: 30 }} />
          </Box>

          <Card
            sx={{
              pt: 6,
              px: 3,
              pb: 4,
              mt: 4,
              borderRadius: 3,
              boxShadow: 3,
            }}
          >
            <Typography variant="h6" align="center" fontWeight="bold" mb={3}>
              Edit Staff: {staff?.staffCode}
            </Typography>

            <Grid container spacing={2} direction="column">
  {[
    { label: "First Name", name: "firstName" },
    { label: "Last Name", name: "lastName" },
    { label: "Mobile", name: "staffMobile" },
    { label: "Email", name: "staffEmailID" },
  ].map((field) => (
    <Grid key={field.name}>
      <TextField
        fullWidth
        label={field.label}
        name={field.name}
        value={formData[field.name]}
        onChange={handleChange}
      />
    </Grid>
  ))}

  <Grid>
    <TextField
      select
      fullWidth
      label="Gender"
      name="staffGender"
      value={formData.staffGender}
      onChange={handleChange}
      SelectProps={{
        MenuProps: { PaperProps: { style: { maxHeight: 150 } } },
      }}
    >
      {["Male", "Female", "Other", "Transgender", "Prefer not to say"].map(
        (g) => (
          <MenuItem key={g} value={g}>
            {g}
          </MenuItem>
        )
      )}
    </TextField>
  </Grid>

  <Grid>
    <TextField
      select
      fullWidth
      label="Role"
      name="roles"
      value={formData.roles}
      onChange={handleChange}
      SelectProps={{
        MenuProps: { PaperProps: { style: { maxHeight: 150 } } },
      }}
    >
      {roleOptions.map((r) => (
        <MenuItem key={r.roleName} value={r.roleName}>
          {r.roleName}
        </MenuItem>
      ))}
    </TextField>
  </Grid>

  <Grid>
    <TextField
      select
      fullWidth
      label="Department"
      name="department"
      value={formData.department}
      onChange={handleChange}
      SelectProps={{
        MenuProps: { PaperProps: { style: { maxHeight: 150 } } },
      }}
    >
      {deptOptions.map((d) => (
        <MenuItem key={d.departmentName} value={d.departmentName}>
          {d.departmentName}
        </MenuItem>
      ))}
    </TextField>
  </Grid>

  <Grid>
    <Button
      variant="contained"
      fullWidth
      onClick={handleUpdate}
      sx={{ py: 1.4, fontWeight: "bold" }}
    >
      Update Staff
    </Button>
  </Grid>
</Grid>

          </Card>
        </Box>
      </Container>

      <Footer />
    </>
  );
};

export default EditStaff;
