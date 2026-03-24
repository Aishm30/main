import React, { useState, useEffect } from "react";
import {
  Box, Tabs, Tab, Card, CardContent,
  Typography, Divider, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  IconButton, CircularProgress, useMediaQuery,
  InputAdornment, TextField
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import Header from "./Header";
import Footer from "./Footer";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";

const HealthManagementList = () => {
  const token = useSelector((state) => state.auth.token);
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const role = useSelector((s) => s.auth.role);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [activeTab, setActiveTab] = useState(0);
  const [prescriptions, setPrescriptions] = useState([]);
  const [diagnoses, setDiagnoses] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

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
    const fetchData = async () => {
      try {
        const [pRes, dRes, lRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/prescriptions/prescriptions`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/diagnosis/getDiagnosis`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/labtests/getLabTests`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setPrescriptions(pRes.data.prescriptions || []);
        setDiagnoses(dRes.data.diagnosisDetails || []);
        setLabTests(lRes.data.labTestDetails || []);
      } catch {
        toast.error("Failed to fetch data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const confirmDelete = async (type, id) => {
    const { isConfirmed } = await Swal.fire({
      title: `Delete this ${type}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#aaa",
      confirmButtonText: "Yes, delete it!",
    });
    if (!isConfirmed) return;

    try {
      const urlMap = {
        prescription: "/prescriptions/deletePrescription/",
        diagnosis: "/diagnosis/deleteDiagnosis/",
        labTest: "/labtests/deleteLabTest/",
      };
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}${urlMap[type]}${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (type === "prescription") {
        setPrescriptions((prev) => prev.filter((i) => i._id !== id));
      } else if (type === "diagnosis") {
        setDiagnoses((prev) => prev.filter((i) => i._id !== id));
      } else {
        setLabTests((prev) => prev.filter((i) => i._id !== id));
      }

      Swal.fire("Deleted!", "", "success");
    } catch {
      Swal.fire("Error deleting.", "", "error");
    }
  };

  const getFilteredData = (data, key) =>
    data.filter((item) =>
      item[key]?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const renderTable = (items, type) => {
    const filtered = getFilteredData(
      items,
      type === "prescription" ? "tabletName" :
      type === "diagnosis" ? "testNames" :
      "testName"
    );

    return (
      <>
        <TextField
          fullWidth
          size="small"
          variant="outlined"
          placeholder={`Search ${type === "prescription" ? "Tablet" : type === "diagnosis" ? "Diagnosis" : "Lab Test"}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            sx: {
      borderRadius: 3, // You can change 2 to 3 or more for more rounding
    }
          }}
          sx={{ mb: 2 }}
        />

        <TableContainer sx={{ maxHeight: 400 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold" }}>
                  {type === "prescription" ? "Tablet Name" :
                   type === "diagnosis" ? "Test Name" : "Lab Test"}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: "bold" }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item._id} hover>
                 <TableCell>
  {type === "prescription"
    ? `${item.tabletName} ${item.dosageMg ? `(${item.dosageMg}mg)` : ""}`
    : type === "diagnosis"
    ? item.testNames
    : item.testName}
</TableCell>

                  <TableCell align="right">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() =>
                        navigate(
                          type === "prescription"
                            ? `/editPrescription/${item._id}`
                            : type === "diagnosis"
                            ? `/editDiagnosis/${item._id}`
                            : `/editLabTest/${item._id}`
                        )
                      }
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => confirmDelete(type, item._id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </>
    );
  };

  if (!isOnline) {
    return (
      <Box sx={{
        height: "100vh", bgcolor: "#f0f2f5", display: "flex", justifyContent: "center", alignItems: "center", px: 2
      }}>
        <Card sx={{
          maxWidth: 400, width: "100%", textAlign: "center", p: 4,
          borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.1)", bgcolor: "#fff"
        }}>
          <Typography variant="h4" color="error">🚫 Offline</Typography>
          <Typography color="text.secondary">You're offline. Please reconnect.</Typography>
        </Card>
      </Box>
    );
  }

  return (
  <>
    <Sidebar />
    <Header />

    {/* 🌊 Background Wave without Clipped Image */}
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


    {/* 🔹 Main Content */}
    <Box
      sx={{
        pt: 10,
        pb: 6,
        px: 2,
        maxWidth: 800,
        mx: "auto",
        minHeight: "90vh",
        position: "relative",
        zIndex: 1,
      }}
    >
      <Tabs
        value={activeTab}
        onChange={(e, v) => {
          setActiveTab(v);
          setSearchTerm("");
        }}
        centered
        variant="fullWidth"
        textColor="primary"
        indicatorColor="primary"
        sx={{ mb: 3 }}
      >
        {["Prescription", "Diagnosis", "Lab Test"].map((label) => (
          <Tab
            key={label}
            label={
              <Box
                sx={{
                  whiteSpace: "normal",
                  textAlign: "center",
                  wordWrap: "break-word",
                  fontSize: { xs: "0.8rem", sm: "1rem" },
                  fontWeight: "bold",
                }}
              >
                {label}
              </Box>
            }
          />
        ))}
      </Tabs>

      <Card
        sx={{
          boxShadow: 6,
          borderRadius: 2,
          backgroundColor: "rgba(255, 255, 255, 0.95)",
        }}
      >
        <CardContent>
          <Typography
            variant="h5"
            align="center"
            gutterBottom
            fontWeight="bold"
            sx={{
              color: "#222",
              textShadow: "0.5px 0.5px 1px rgba(255,255,255,0.6)",
            }}
          >
            {["Prescription List", "Diagnosis List", "Lab Test List"][activeTab]}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {loading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : (
            renderTable(
              activeTab === 0
                ? prescriptions
                : activeTab === 1
                ? diagnoses
                : labTests,
              activeTab === 0
                ? "prescription"
                : activeTab === 1
                ? "diagnosis"
                : "labTest"
            )
          )}
        </CardContent>
      </Card>
    </Box>

    <Footer />
  </>
);

};

export default HealthManagementList;
