import React, { useState, useEffect } from "react";
import {
  Box, Card, CardContent, Typography, Divider,Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, CircularProgress, InputAdornment, TextField
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import axios from "axios";
import { useSelector,useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";


const MedicinesList = () => {

  const theme = useTheme();

  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
const [toDate, setToDate] = useState("");

  const token = useSelector((state) => state.auth.token);
      const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
      const role = useSelector((s) => s.auth.role);
      const navigate = useNavigate();
        const [isOnline, setIsOnline] = useState(navigator.onLine);
        const [isTokenValid, setIsTokenValid] = useState(null);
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
    const fetchPrescriptions = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/prescriptions/prescriptions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPrescriptions(response.data.prescriptions || []);
      } catch {
        toast.error("Failed to fetch prescriptions.");
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, [token]);

  const confirmDelete = async (id) => {
    const { isConfirmed } = await Swal.fire({
      title: "Delete this prescription?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#aaa",
      confirmButtonText: "Yes, delete it!",
    });
    if (!isConfirmed) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/prescriptions/deletePrescription/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPrescriptions((prev) => prev.filter((item) => item._id !== id));
      Swal.fire("Deleted!", "", "success");
    } catch {
      Swal.fire("Error deleting.", "", "error");
    }
  };

 const filtered = prescriptions.filter((item) => {
  const matchesName = item.tabletName?.toLowerCase().includes(searchTerm.toLowerCase());

  const stockDate = item.stockDate ? new Date(item.stockDate) : null;
  const from = fromDate ? new Date(fromDate) : null;
  const to = toDate ? new Date(toDate) : null;

  let matchesDate = true;
  if (from && stockDate) {
    matchesDate = stockDate >= from;
  }
  if (to && stockDate) {
    matchesDate = matchesDate && stockDate <= to;
  }

  return matchesName && matchesDate;
});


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
              }}
            >
              <Typography variant="h4" gutterBottom sx={{ color: "#d32f2f", fontWeight: 600 }}>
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
      {/* Background Waves */}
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

      {/* Main Content */}
      <Box
        sx={{
          pt: 10,
          pb: 6,
          px: 2,
          maxWidth: 900,
          mx: "auto",
          minHeight: "90vh",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Card sx={{ boxShadow: 6, borderRadius: 2, backgroundColor: "rgba(255, 255, 255, 0.95)" }}>
          <CardContent>
  <Typography variant="h5" align="center" fontWeight="bold" gutterBottom>
    Purchased Medicines List
  </Typography>
  <Divider sx={{ mb: 2 }} />

  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, alignItems: "center" }}>
  <TextField
    size="small"
    variant="outlined"
    placeholder="Search Tablet..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <SearchIcon />
        </InputAdornment>
      ),
      sx: { borderRadius: 3 },
    }}
    sx={{ flexGrow: 1, minWidth: 200 }}
  />
  <TextField
    type="date"
    size="small"
    label="From Date"
    InputLabelProps={{ shrink: true }}
    value={fromDate}
    onChange={(e) => setFromDate(e.target.value)}
  />
  <TextField
    type="date"
    size="small"
    label="To Date"
    InputLabelProps={{ shrink: true }}
    value={toDate}
    onChange={(e) => setToDate(e.target.value)}
  />
  <Button
    size="small"
    variant="outlined"
    onClick={() => {
      setFromDate("");
      setToDate("");
      setSearchTerm("");
    }}
  >
    Clear
  </Button>
</Box>


  {loading ? (
    <Box display="flex" justifyContent="center" py={4}>
      <CircularProgress />
    </Box>
  ) : (
    <TableContainer sx={{ maxHeight: 500 }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: "bold" }}>Tablet Name</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Dosage (mg)</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Quantity</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Stock Date</TableCell>
            <TableCell align="right" sx={{ fontWeight: "bold" }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filtered.map((item) => (
            <TableRow key={item._id} hover>
              <TableCell>{item.tabletName}</TableCell>
              <TableCell>{item.dosageMg || "-"}</TableCell>
              <TableCell>{item.quantity || "-"}</TableCell>
              <TableCell>{item.stockDate ? new Date(item.stockDate).toLocaleDateString() : "-"}</TableCell>
              <TableCell align="right">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => navigate(`/editPharmaPrescription/${item._id}`)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => confirmDelete(item._id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )}
</CardContent>

        </Card>
      </Box>
      <Footer />
      <ToastContainer />
    </>
  );
};

export default MedicinesList;
