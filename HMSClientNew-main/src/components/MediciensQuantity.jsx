import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Divider,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  CircularProgress,
  TextField,
  InputAdornment,
  Paper,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import axios from "axios";

const MediciensQuantity = () => {
  const [loading, setLoading] = useState(true);
  const [tablets, setTablets] = useState([]);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const token = useSelector((state) => state.auth.token);
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const role = useSelector((s) => s.auth.role);
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(null);

  const dispatch = useDispatch();

  // Online/Offline detection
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

  // Verify session
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("token");
      const sessionId = localStorage.getItem("sessionId");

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
              "x-session-id": sessionId,
            },
          }
        );

        if (response.status === 200 && response.data.valid) {
          setIsTokenValid(true);
        } else {
          setIsTokenValid(false);
        }
      } catch (error) {
        console.log("Session verify failed:", error);
        setIsTokenValid(false);
      }
    };

    verifySession();
  }, []);

  // Auto logout if invalid
  useEffect(() => {
    const autoLogout = async () => {
      const sessionId = localStorage.getItem("sessionId");

      if (sessionId) {
        try {
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/api/logout`,
            {
              sessionId,
              status: "terminated in HospitalProfile",
            }
          );
          console.log("✅ Session terminated in DB.");
        } catch (error) {
          console.error(" Auto logout failed:", error);
        }
      }

      localStorage.removeItem("token");
      localStorage.removeItem("sessionId");

      dispatch(logout());

      Swal.fire({
        icon: "warning",
        title: "Unauthorized Access",
        text: "You are not authorized. Please log in again.",
        confirmButtonText: "Go to Login",
        confirmButtonColor: "#3085d6",
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then(() => {
        navigate("/");
      });
    };

    if (isTokenValid === false || !isAuthenticated || !role) {
      autoLogout();
    }
  }, [isTokenValid, isAuthenticated, role, navigate]);

  // Function to fetch stock data
  const fetchTablets = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/prescriptions/mediciensQuantity`
      );
      setTablets(response.data.tablets || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch tablet quantities.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch stock initially and on custom event
  useEffect(() => {
    fetchTablets();

    const handleStockUpdated = () => {
      console.log("Stock updated event received – refetching data");
      fetchTablets();
    };

    window.addEventListener("stock-updated", handleStockUpdated);

    return () => {
      window.removeEventListener("stock-updated", handleStockUpdated);
    };
  }, []);

  const filteredTablets = tablets.filter((tablet) =>
    tablet.tabletName?.toLowerCase().includes(searchTerm.toLowerCase())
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
              fontWeight="bold"
              gutterBottom
            >
              Stock Details
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <TextField
              fullWidth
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
              sx={{ mb: 2 }}
            />

            {loading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Typography color="error">{error}</Typography>
            ) : (
              <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        Tablet Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        Total Quantity
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredTablets.map((tablet, index) => (
                      <TableRow key={index} hover>
                        <TableCell>{tablet.tabletName}</TableCell>
                        <TableCell>{tablet.totalQuantity}</TableCell>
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
    </>
  );
};

export default MediciensQuantity;
