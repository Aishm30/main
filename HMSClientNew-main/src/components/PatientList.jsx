import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  CircularProgress,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  MoreVert as MoreVertIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";

const PatientList = () => {
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const [isTokenValid, setIsTokenValid] = useState(true);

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
    const fetchPatients = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/patients/getPatients`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setPatients(response.data.patients);
      } catch (error) {
        Swal.fire("Error", "Failed to load patients.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [token]);

  const handleActionClick = (event, id) => {
    setSelectedId(id);
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this patient?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#14b8a6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `${import.meta.env.VITE_API_BASE_URL}/patients/deletePatient/${id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setPatients(patients.filter((p) => p._id !== id));
          Swal.fire("Deleted!", "Patient has been deleted.", "success");
        } catch {
          Swal.fire("Error", "Failed to delete patient.", "error");
        }
      }
    });
  };

  const filteredPatients = patients.filter((p) =>
    `${p.name} ${p.mobile}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );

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
        <path
          d="M0,650 C360,600 1080,800 1440,700 L1440,1200 L0,1200 Z"
          fill="url(#wave1)"
          opacity="0.8"
          stroke="#42a5f5"
          strokeWidth="3"
        />
        <path
          d="M0,750 C400,700 1040,900 1440,800 L1440,1200 L0,1200 Z"
          fill="url(#wave2)"
          opacity="0.5"
          stroke="#29b6f6"
          strokeWidth="2"
        />
        <path
          d="M0,850 C400,800 1040,1000 1440,900 L1440,1200 L0,1200 Z"
          fill="url(#wave3)"
          opacity="0.4"
          stroke="#03a9f4"
          strokeWidth="2"
        />
      </Box>

      <Box
        sx={{
          pt: { xs: 14, sm: 16, md: 14 },
          px: { xs: 2, sm: 3 },
          maxWidth: 1200,
          mx: "auto",
          mb: 4,
         
        }}
      >
        <Card
          sx={{
            pt: 7,
            px: 3,
            pb: 5,
            position: "relative",
            overflow: "visible",
            borderRadius: 1,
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
            }}
          >
            <PeopleIcon sx={{ color: "#fff", fontSize: 30 }} />
          </Box>

          <Typography variant="h5" align="center" fontWeight="bold" mb={3}>
            Patient List
          </Typography>

          <Box mb={3}>
            <TextField
              fullWidth
              placeholder="Search by name or mobile..."
              variant="outlined"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                sx: { borderRadius: 3 }
              }}
            />
          </Box>

          {loading ? (
            <Box textAlign="center" py={5}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                      Name
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                      Mobile
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                      Age
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                      Gender
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                      Reg. Date
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPatients.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell align="center">{p.name}</TableCell>
                      <TableCell align="center">{p.mobile}</TableCell>
                      <TableCell align="center">{p.age}</TableCell>
                      <TableCell align="center">{p.gender}</TableCell>
                      <TableCell align="center">
                        {p.patientRegDate && !isNaN(new Date(p.patientRegDate))
                          ? new Date(p.patientRegDate).toLocaleDateString(
                              "en-IN"
                            )
                          : "N/A"}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={(e) => handleActionClick(e, p._id)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                        <Menu
                          anchorEl={anchorEl}
                          open={Boolean(anchorEl) && selectedId === p._id}
                          onClose={handleClose}
                        >
                          <MenuItem
                            onClick={() => navigate(`/editPatient/${p._id}`)}
                          >
                            <EditIcon sx={{ color: "#1976d2", mr: 1 }} /> Edit
                          </MenuItem>
                          <MenuItem onClick={() => handleDelete(p._id)}>
                            <DeleteIcon sx={{ color: "#d32f2f", mr: 1 }} />{" "}
                            Delete
                          </MenuItem>
                        </Menu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default PatientList;
