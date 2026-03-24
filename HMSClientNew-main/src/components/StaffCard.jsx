import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  Typography,
  Button,
  CircularProgress,
  Container,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { logout } from '../redux/authSlice'; 

const StaffCard = () => {
  const { staffId } = useParams();
  const reduxToken = useSelector((state) => state.auth.token);
  const token = reduxToken || localStorage.getItem("token");
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userRole = useSelector((state) => state.auth.user?.role);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const role = useSelector((state) => state.auth.user?.role);

  const [staffHTML, setStaffHTML] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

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
      
        if (isTokenValid === false || !isAuthenticated || !userRole) {
          autoLogout();
        }
      }, [isTokenValid, isAuthenticated, role, navigate]);

  useEffect(() => {
    if (!token) {
      Swal.fire("Unauthorized", "Please login again", "warning").then(() => {
        navigate("/login");
      });
      return;
    }

    if (!staffId) {
      Swal.fire("Error", "Invalid Staff ID", "error");
      navigate("/staffList");
      return;
    }

    const fetchStaffCard = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/staff/generateIdCard/${staffId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "text/html",
            },
          }
        );
        setStaffHTML(response.data);
      } catch (error) {
        Swal.fire("Error", "Error fetching staff ID card", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchStaffCard();
  }, [staffId, token, navigate]);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/staff/generateIdCard/${staffId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/pdf",
          },
          responseType: "blob",
        }
      );
      const staffCode = response.headers["x-staff-code"] || "staff";
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${staffCode}_id_card.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      Swal.fire("Error", "Error downloading PDF", "error");
    } finally {
      setDownloading(false);
    }
  };

  if (!isOnline) {
      return (
        <Box sx={{
          height: "100vh", bgcolor: "#f0f2f5",
          display: "flex", justifyContent: "center", alignItems: "center", px: 2
        }}>
          <Card sx={{
            maxWidth: 400, width: "100%", textAlign: "center", p: 4,
            borderRadius: 4, boxShadow: 3, backgroundColor: "#fff"
          }}>
            <Typography variant="h4" sx={{ color: "#d32f2f", fontWeight: 600 }}>
              🚫 Offline
            </Typography>
            <Typography color="text.secondary">
              You are offline. Check your connection and try again.
            </Typography>
          </Card>
        </Box>
      );
    }

  return (
    <Box display="flex" flexDirection="column" minHeight="100vh">
      <Header />

      <Box display="flex" flexGrow={1} overflow="hidden">
        <Sidebar />

        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#f0f8ff",
            px: 2,
            py: 8,
          }}
        >
          <Container maxWidth="sm">
            {loading ? (
              <Box display="flex" justifyContent="center" my={4}>
                <CircularProgress />
              </Box>
            ) : staffHTML ? (
              <>
                <Box
                  sx={{
                    mt: 2,
                    width: "100%",
                    maxWidth: "300px",
                    overflowX: "auto",
                    borderRadius: 1,
                    backgroundColor: "#fff",
                    boxShadow: 3,
                    mx: "auto",
                  }}
                  dangerouslySetInnerHTML={{ __html: staffHTML }}
                />

                <Box mt={4} display="flex" justifyContent="center">
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={downloadPDF}
                    disabled={downloading}
                    startIcon={<CloudDownloadIcon />}
                    sx={{
                      fontWeight: "bold",
                      px: 3,
                      py: 1.2,
                      minWidth: isSmall ? "100%" : "220px",
                    }}
                  >
                    {downloading ? (
                      <CircularProgress size={22} color="inherit" />
                    ) : (
                      "Download ID Card"
                    )}
                  </Button>
                </Box>
              </>
            ) : (
              <Typography color="error" align="center" mt={2}>
                ID Card not found.
              </Typography>
            )}
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  );
};

export default StaffCard;
