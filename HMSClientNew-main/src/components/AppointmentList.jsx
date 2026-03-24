import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  Typography,
  TextField,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Pagination,
  CircularProgress,
  Backdrop,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Close as CloseIcon,
  PersonAdd as PersonAddIcon,
  EventNote as EventNoteIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";
import { useSelector,useDispatch } from "react-redux";

const AppointmentList = () => {
  const [appointments, setAppointments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");
const [closeReason, setCloseReason] = useState("");
const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const userRole = useSelector((state) => state.auth.role);


  const pageSize = 10;

  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedAppt, setSelectedAppt] = useState(null);

  const token = useSelector((state) => state.auth.token);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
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
  

  const fetchAppointments = async (startDate = null, endDate = null) => {
  try {
    let url = `${import.meta.env.VITE_API_BASE_URL}/appointments/getTodayAppointments`;

    // If user has selected dates, add them as query params
    if (startDate && endDate) {
      url += `?startDate=${startDate}&endDate=${endDate}`;
    }

    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });

    const data = response.data;
    console.log(data.appointments);


    if (data.code === 200) {
      setAppointments(data.appointments);
      updateFiltered(data.appointments, searchTerm, currentPage);
    } else {
      Swal.fire("Error", data.message, "error");
    }
  } catch (error) {
    Swal.fire("Error", "Error fetching appointments", "error");
  }
};


  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateFiltered = (source, term, page) => {
    let filtered = source;
    if (term) {
      filtered = source.filter((appt) =>
        [appt.name, appt.department, appt.doctorName].some((field) =>
          field?.toLowerCase().includes(term.toLowerCase())
        )
      );
    }
    const start = (page - 1) * pageSize;
    setFilteredAppointments(filtered.slice(start, start + pageSize));
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    updateFiltered(appointments, term, currentPage);
  };
  const handleDownloadAllTodayPDF = async () => {
  try {
    setLoadingPDF(true);
    const res = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/appointments/generateTodayAppointmentsPdf`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        responseType: "blob",
      }
    );

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Today_Appointments.pdf");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch {
    Swal.fire("Error", "Failed to download today's appointments", "error");
  } finally {
    setLoadingPDF(false);
  }
};


  const handleAssignToDoctor = async (id) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/appointments/assignToDoctor/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      if (response.data.code === 200) {
        Swal.fire("Success", "Assigned to doctor", "success");
        const updated = appointments.map((a) =>
          a._id === id ? { ...a, status: "consult" } : a
        );
        setAppointments(updated);
        updateFiltered(updated, searchTerm, currentPage);
      } else {
        Swal.fire("Error", response.data.message, "error");
      }
    } catch {
      Swal.fire("Error", "Assignment failed", "error");
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Close Appointment?",
      text: "This will mark the appointment as closed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Close",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/appointments/closeAppointment/${id}`,
          {},
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );
        if (res.data.code === 200) {
          Swal.fire("Closed", "Appointment closed", "success");
          const updated = appointments.map((a) =>
            a._id === id ? { ...a, status: "closed" } : a
          );
          setAppointments(updated);
          updateFiltered(updated, searchTerm, currentPage);
        } else {
          Swal.fire("Error", res.data.message, "error");
        }
      } catch {
        Swal.fire("Error", "Close failed", "error");
      }
    }
  };

  const handlePermanentDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Permanently Delete?",
      text: "This cannot be undone!",
      icon: "error",
      showCancelButton: true,
      confirmButtonText: "Delete",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/appointments/permanentDelete/${id}`,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );
        if (res.data.code === 200) {
          Swal.fire("Deleted", "Appointment removed", "success");
          const updated = appointments.filter((a) => a._id !== id);
          setAppointments(updated);
          updateFiltered(updated, searchTerm, currentPage);
        } else {
          Swal.fire("Error", res.data.message, "error");
        }
      } catch {
        Swal.fire("Error", "Delete failed", "error");
      }
    }
  };

  const handleDownloadPDF = async (appointmentID) => {
    try {
      setLoadingPDF(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/consultations/generateConsultationPdf/${appointmentID}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Consultation_${appointmentID}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      Swal.fire("Error", "Failed to download PDF", "error");
    } finally {
      setLoadingPDF(false);
    }
  };

  const handleMenuClick = (event, appt) => {
    setAnchorEl(event.currentTarget);
    setSelectedAppt(appt);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAppt(null);
  };

  const handleConfirmCloseAppointment = async () => {
  if (!selectedAppt) return;

  if (!closeReason.trim()) {
    Swal.fire("Error", "Please enter a close reason.", "error");
    return;
  }

  try {
    const res = await axios.put(
      `${import.meta.env.VITE_API_BASE_URL}/appointments/closeAppointment/${selectedAppt._id}`,
      { reason: closeReason },
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );

    if (res.data.code === 200) {
      Swal.fire("Closed", "Appointment closed", "success");

      // ✅ When updating, include the reason too!
      const updated = appointments.map((a) =>
        a._id === selectedAppt._id
          ? { ...a, status: "closed", closedReason: closeReason } // <-- include it here!
          : a
      );

      setAppointments(updated);
      updateFiltered(updated, searchTerm, currentPage);
      setCloseDialogOpen(false);
      setCloseReason(closeReason);
    } else {
      Swal.fire("Error", res.data.message, "error");
    }
  } catch {
    Swal.fire("Error", "Close failed", "error");
  }
};



  const handleMenuAction = (action) => {
    if (!selectedAppt) return;
    const id = selectedAppt._id;
    const appointmentID = selectedAppt.appointmentID;
    if (action === "assign") handleAssignToDoctor(id);
    if (action === "close"){ setCloseDialogOpen(true)
      return; // Open dialog instead of closing immediately
    };
    if (action === "delete") handlePermanentDelete(id);
    if (action === "download") handleDownloadPDF(id);
    handleMenuClose();
  };

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
    updateFiltered(appointments, searchTerm, value);
  };

  const pageCount = Math.ceil(
    (searchTerm
      ? appointments.filter((appt) =>
          [appt.name, appt.department, appt.doctorName].some((field) =>
            field?.toLowerCase().includes(searchTerm.toLowerCase())
          )
        ).length
      : appointments.length) / pageSize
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
               You are currently offline. Please check your internet connection and
               try again.
             </Typography>
           </Card>
         </Box>
       );
     }

 return (
  <Box
    display="flex"
    flexDirection="column"
    minHeight="100vh"
   // sx={{ backgroundColor: "#ffffff" }}
  >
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

    {/* Main Layout */}
    <Box display="flex" flex="1" flexDirection={{ xs: "column", md: "row" }} sx={{ pt: { xs: 8, sm: 10 } }}>
      <Sidebar />

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
        <Card
          sx={{
            p: { xs: 2, sm: 3 },
            pt: 8,
            position: "relative",
            overflow: "visible",
          }}
        >
          {/* Floating Icon */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: "50%",
              transform: "translate(-50%, -50%)",
              backgroundColor: "#1976d2",
              borderRadius: "50%",
              boxShadow: 3,
              width: 56,
              height: 56,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <EventNoteIcon sx={{ fontSize: 28, color: "white" }} />
          </Box>

          {/* Title */}
          <Typography
            variant="h6"
            align="center"
            fontWeight="bold"
            mb={3}
            sx={{ mt: 2, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
          >
            Today's Appointments 
          </Typography>

          {/* Search Field */}
          <Box
  sx={{
    mb: 3,
    display: "flex",
    flexDirection: { xs: "column", sm: "row" },
    alignItems: "center",
    gap: 2,
    flexWrap: "wrap",
  }}
>
  <TextField
    label="Search by Name, Dept, or Doctor"
    value={searchTerm}
    onChange={handleSearch}
    size="small"
    sx={{
    flex: 1,
    minWidth: "200px",
    "& .MuiOutlinedInput-root": {
      borderRadius: 3, // ✅ this controls the input outline radius
    },
  }}
  />

  <TextField
    label="Start Date"
    type="date"
    value={startDate}
    onChange={(e) => setStartDate(e.target.value)}
    size="small"
    InputLabelProps={{ shrink: true }}
    sx={{ width: { xs: "100%", sm: "160px" } }}
  />

  <TextField
    label="End Date"
    type="date"
    value={endDate}
    onChange={(e) => setEndDate(e.target.value)}
    size="small"
    InputLabelProps={{ shrink: true }}
    sx={{ width: { xs: "100%", sm: "160px" } }}
  />

  <Button
    variant="outlined"
    color="primary"
    onClick={() => fetchAppointments(startDate, endDate)}
    sx={{ whiteSpace: "nowrap" }}
  >
    Search
  </Button>

  <Button
    variant="outlined"
    color="primary"
    onClick={() => {
      setStartDate("");
      setEndDate("");
      fetchAppointments();
    }}
    sx={{ whiteSpace: "nowrap" }}
  >
    Clear
  </Button>

  <Button
    variant="contained"
    color="primary"
    startIcon={<DownloadIcon />}
    onClick={handleDownloadAllTodayPDF}
    sx={{
      whiteSpace: "nowrap",
    }}
  >
    Download Report
  </Button>
</Box>


          {/* Table */}
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: "#1976d2" }}>
                  {[
                    "Token",
                    "Date",
                    "Name",
                    "Phone",
                    "Department",
                    "Doctor",
                    "Type",
                    "Amount",
                    "Status",
                    "Actions",
                  ].map((head) => (
                    <TableCell
                      key={head}
                      align="center"
                      sx={{
                        color: "white",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                        fontSize: { xs: "0.65rem", sm: "0.85rem" },
                        px: { xs: 1, sm: 2 },
                      }}
                    >
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredAppointments.map((appt) => (
                  <TableRow
                    key={appt._id}
                    hover
                    sx={{
                      "&:hover": { backgroundColor: "#f0f0f0" },
                    }}
                  >
                    <TableCell align="center">{appt.tokenNum}</TableCell>
                    <TableCell align="center">
                      {new Date(appt.appointmentDate).toLocaleDateString("en-GB")}
                    </TableCell>
                    <TableCell align="center">{appt.name}</TableCell>
                    <TableCell align="center">{appt.mobile}</TableCell>
                    <TableCell align="center">{appt.department}</TableCell>
                    <TableCell align="center">{appt.doctorName || "N/A"}</TableCell>
                    <TableCell align="center">{appt.appointmentType}</TableCell>
                    <TableCell align="center">{appt.consultationFee}</TableCell>
                    <TableCell align="center">
  <Tooltip
    title={
      appt.status === "closed" && appt.closedReason
        ? (
            <Box sx={{ p: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 500 }}
              >
                {appt.closedReason}
              </Typography>
            </Box>
          )
        : ""
    }
    placement="top"
    arrow
    componentsProps={{
      tooltip: {
        sx: {
          backgroundColor: "#424242",
          color: "white",
          fontSize: "0.8rem",
          borderRadius: 1,
          boxShadow: 3,
          maxWidth: 250,
        },
      },
      arrow: {
        sx: {
          color: "#333",
        },
      },
    }}
    disableHoverListener={appt.status !== "closed"}
  >
    <Box
      sx={{
        display: "inline-block",
        px: 1.5,
        py: 0.5,
        borderRadius: "12px",
        backgroundColor:
          appt.status === "consult"
            ? "#4caf50"
            : appt.status === "closed"
            ? "#f44336"
            : "#ff9800",
        color: "white",
        fontSize: "0.75rem",
        fontWeight: 600,
        textTransform: "capitalize",
      }}
    >
      {appt.status}
    </Box>
  </Tooltip>
</TableCell>


                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuClick(e, appt)}
                        sx={{
                          backgroundColor:
                            anchorEl && selectedAppt?._id === appt._id
                              ? "#e3f2fd"
                              : "transparent",
                          "&:hover": {
                            backgroundColor: "#e3f2fd",
                          },
                        }}
                      >
                        <MoreVertIcon
                          sx={{
                            color:
                              anchorEl && selectedAppt?._id === appt._id
                                ? "#1976d2"
                                : "inherit",
                          }}
                        />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Pagination
  count={pageCount}
  page={currentPage}
  onChange={handlePageChange}
  sx={{
    mt: 4,
    display: "flex",
    justifyContent: "center",
    "& .MuiPaginationItem-root": {
      fontWeight: 500,
    },
    "& .Mui-selected": {
      backgroundColor: "#1976d2 !important", // Match header color
      color: "white",
      fontWeight: 600,
      "&:hover": {
        backgroundColor: "#1565c0", // Optional darker hover
      },
    },
  }}
/>


          {/* Menu with Icon Coloring */}
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
  {/* Assign to Doctor */}
  <MenuItem
    onClick={() => handleMenuAction("assign")}
    disabled={["closed", "consult"].includes(selectedAppt?.status)}
    sx={{
      fontWeight: 500,
      "&:hover": {
        backgroundColor: "#e3f2fd",
      },
    }}
  >
    <PersonAddIcon fontSize="small" sx={{ mr: 1, color: "#1976d2" }} />
    Assign to Doctor
  </MenuItem>

  {/* Close Appointment */}
  <MenuItem
    onClick={() => handleMenuAction("close")}
    sx={{
      fontWeight: 500,
      "&:hover": {
        backgroundColor: "#fdecea",
      },
    }}
  >
    <CloseIcon fontSize="small" sx={{ mr: 1, color: "#d32f2f" }} />
    Close Appointment
  </MenuItem>

  {/* Delete Permanently */}
  <MenuItem
    onClick={() => handleMenuAction("delete")}
    sx={{
      fontWeight: 500,
      "&:hover": {
        backgroundColor: "#fff3e0",
      },
    }}
  >
    <DeleteIcon fontSize="small" sx={{ mr: 1, color: "#ef6c00" }} />
    Delete Permanently
  </MenuItem>

  {/* Download PDF (only for closed status) */}
  {selectedAppt?.status === "closed" && (
    <MenuItem
      onClick={() => handleMenuAction("download")}
      sx={{
        fontWeight: 500,
        "&:hover": {
          backgroundColor: "#e8f5e9",
        },
      }}
    >
      <DownloadIcon fontSize="small" sx={{ mr: 1, color: "#2e7d32" }} />
      Download PDF
    </MenuItem>
  )}
</Menu>
<Dialog open={closeDialogOpen} onClose={() => setCloseDialogOpen(false)}>
  <DialogTitle>Close Appointment</DialogTitle>
  <DialogContent>
    <Typography variant="body2" sx={{ mb: 1 }}>
      Please provide a reason for closing this appointment:
    </Typography>
    <TextField
      fullWidth
      multiline
      minRows={3}
      value={closeReason}
      onChange={(e) => setCloseReason(e.target.value)}
      placeholder="Enter reason..."
    />
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setCloseDialogOpen(false)}>Cancel</Button>
    <Button variant="contained" color="error" onClick={handleConfirmCloseAppointment}>
      Close Appointment
    </Button>
  </DialogActions>
</Dialog>




          {/* Loader */}
         {loadingPDF && (
  <Box
    sx={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0,0,0,0.4)",
      zIndex: 9999,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <CircularProgress size={80} />
  </Box>
)}

        </Card>
      </Box>
    </Box>

    <Footer />
  </Box>
);

};

export default AppointmentList;