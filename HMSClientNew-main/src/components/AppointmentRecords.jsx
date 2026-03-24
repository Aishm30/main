import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Box,
  Typography,
  Card,
    Grid,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Button,
  CircularProgress,
} from "@mui/material";
import { Phone, Cake, Person } from "@mui/icons-material";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { logout } from "../redux/authSlice";

const AppointmentRecords = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { token, isAuthenticated, role } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [expandedRows, setExpandedRows] = useState([]);

  const toggleDetails = (index) => {
    setExpandedRows((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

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

  const formatDateToDDMMYYYY = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const fetchAppointments = async (date) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/appointments/doctorAppointmentsHistory`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.code === 200) {
        const filtered = response.data.appointments.filter((appointment) => {
          const formattedAppointmentDate = formatDateToDDMMYYYY(appointment.appointmentDate);
          const formattedSelectedDate = formatDateToDDMMYYYY(date);
          return formattedAppointmentDate === formattedSelectedDate;
        });
        setAppointments(filtered);
        setCurrentPage(1);
      } else {
        Swal.fire("Error", response.data.message || "Failed to fetch appointments", "error");
      }
    } catch (error) {
      Swal.fire("Error", "Error fetching appointments.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments(selectedDate);
  }, [selectedDate]);

  const totalPages = Math.ceil(
    appointments.filter((a) =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).length / pageSize
  );

  const paginatedAppointments = appointments
    .filter((a) =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const [downloadingReport, setDownloadingReport] = useState(false);


  const handleDownloadReport = async () => {
  setDownloadingReport(true);
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/appointments/generateDoctorAppointmentsPdf`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob", // For PDF
      }
    );

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `appointment_report_${new Date().toISOString().slice(0, 10)}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("PDF download error:", error);
    Swal.fire("Download Failed", "There was an issue downloading the PDF report.", "error");
  } finally {
    setDownloadingReport(false);
  }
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
    <Box sx={{ p: 2, position: "relative", mt: 12 }}>
      <Box
        sx={{
          position: "absolute",
          top: 30,
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 2,
          bgcolor: "#1976d2",
          borderRadius: "50%",
          boxShadow: 3,
          p: 1.5,
        }}
      >
        <Person sx={{ fontSize: 40, color: "#fff" }} />
      </Box>

      <Card sx={{ pt: 8, px: 4, pb: 4, borderRadius: 4, boxShadow: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Appointment Records
        </Typography>

        <Grid
  container
  alignItems="center"
  justifyContent="space-between"
  sx={{ mb: 3, gap: 2 }}
>
  {/* Date Picker */}
  <Box
    sx={{
      flexBasis: { xs: '100%', md: '25%' },
      maxWidth: { xs: '100%', md: '25%' },
    }}
  >
    <Box display="flex" alignItems="center" gap={1} width="100%">
      <Typography variant="body1">Select Date:</Typography>
      <TextField
        type="date"
        size="small"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        fullWidth
      />
    </Box>
  </Box>

  {/* Search + Download */}
  <Box
    sx={{
      flexBasis: { xs: '100%', md: '50%' },
      maxWidth: { xs: '100%', md: '50%' },
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      alignItems: 'center',
      justifyContent: { xs: 'flex-start', md: 'flex-end' },
      gap: 2,
    }}
  >
    <TextField
      size="small"
      placeholder="Search by name"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      sx={{
        flex: { xs: '1 1 100%', md: '0 1 auto' },
        minWidth: { xs: "100%", sm: 200 },
        maxWidth: 600,
      }}
    />
    <Box position="relative" display="flex" alignItems="center">
      <Button
        variant="contained"
        onClick={handleDownloadReport}
        disabled={downloadingReport}
      >
        {downloadingReport ? "Downloading..." : "Download Report"}
      </Button>
      {downloadingReport && (
        <CircularProgress
          size={24}
          sx={{
            color: "#1976d2",
            position: "absolute",
            right: -35,
          }}
        />
      )}
    </Box>
  </Box>
</Grid>




        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" mt={4}>
            <CircularProgress sx={{ color: "#1976d2" }} />
          </Box>
        ) : paginatedAppointments.length > 0 ? (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
  <TableRow sx={{ backgroundColor: "#1976d2" }}>
    <TableCell sx={{ width: "5%", color: "#fff", fontWeight: "bold" }} align="center">#</TableCell>
    <TableCell sx={{ width: "45%", color: "#fff", fontWeight: "bold" }} align="left">Name</TableCell>
    <TableCell sx={{ width: "50%", color: "#fff", fontWeight: "bold" }} align="center">Status</TableCell>
  </TableRow>
</TableHead>
<TableBody>
  {paginatedAppointments.map((appointment, index) => {
    const actualIndex = (currentPage - 1) * pageSize + index;
    const prefix = appointment.gender?.toLowerCase() === "male" ? "Mr." : "Mrs.";

    return (
      <TableRow key={actualIndex} hover>
        <TableCell align="center">{actualIndex + 1}</TableCell>
        <TableCell align="left">
          <Typography variant="body1" fontWeight={600}>
            {`${prefix} ${appointment.name}`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ({appointment.mobile})
          </Typography>
        </TableCell>
        <TableCell align="center">
          <Box
            sx={{
              display: "inline-block",
              px: 1.5,
              py: 0.5,
              borderRadius: "12px",
              backgroundColor:
                appointment.status === "consult"
                  ? "#4caf50"
                  : appointment.status === "closed"
                  ? "#f44336"
                  : "#ff9800",
              color: "white",
              fontSize: "0.75rem",
              fontWeight: 600,
              textTransform: "capitalize",
            }}
          >
            {appointment.status}
          </Box>
        </TableCell>
      </TableRow>
    );
  })}
</TableBody>

            </Table>
          </TableContainer>
        ) : (
          <Typography variant="body1" align="center" color="text.secondary" mt={4}>
            No appointments found for selected date
          </Typography>
        )}

        {totalPages > 1 && (
          <Box display="flex" justifyContent="center" mt={4} gap={1} flexWrap="wrap">
            <Button
              variant="outlined"
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Prev
            </Button>
            {[...Array(totalPages)].map((_, index) => (
              <Button
                key={index}
                variant={currentPage === index + 1 ? "contained" : "outlined"}
                onClick={() => paginate(index + 1)}
              >
                {index + 1}
              </Button>
            ))}
            <Button
              variant="outlined"
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </Box>
        )}
      </Card>
    </Box>
    <Footer />
  </>
);


};

export default AppointmentRecords;
