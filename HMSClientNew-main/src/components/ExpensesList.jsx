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
  Stack,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  InsertDriveFile as FileIcon,
  CurrencyRupee as ExpenseIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";

const ExpensesList = () => {
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);
  const [allExpenses, setAllExpenses] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isTokenValid, setIsTokenValid] = useState(null);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userRole = useSelector((state) => state.auth.role);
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

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/expenses/all`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAllExpenses(response.data);
        setExpenses(response.data);
        const total = response.data.reduce((sum, e) => sum + parseFloat(e.amount), 0);
        setTotalAmount(total);
      } catch (error) {
        Swal.fire("Error", "Failed to load expenses.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();

  }, [token]);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you want to permanently delete this expense?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#14b8a6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `${import.meta.env.VITE_API_BASE_URL}/expenses/delete/${id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const updatedAll = allExpenses.filter((e) => e._id !== id);
          setAllExpenses(updatedAll);
          const updatedFiltered = expenses.filter((e) => e._id !== id);
          setExpenses(updatedFiltered);
          const total = updatedFiltered.reduce((sum, e) => sum + parseFloat(e.amount), 0);
          setTotalAmount(total);
          Swal.fire("Deleted!", "Expense has been deleted.", "success");
        } catch {
          Swal.fire("Error", "Failed to delete expense.", "error");
        }
      }
    });
  };

  const handleActionClick = (event, id) => {
    setSelectedId(id);
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  const filterByDate = () => {
    if (!fromDate || !toDate) {
      return Swal.fire("Required", "Please select both From and To dates.", "info");
    }
    const formatDate = (dateStr) => new Date(dateStr).toISOString().split("T")[0];
    const filtered = allExpenses.filter((expense) => {
      const expenseDate = formatDate(expense.date);
      return expenseDate >= fromDate && expenseDate <= toDate;
    });
    setExpenses(filtered);
    const total = filtered.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    setTotalAmount(total);
  };

  const generatePDF = () => {
    if (expenses.length === 0) {
      return Swal.fire("No Data", "No expenses to generate report.", "info");
    }
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Hospital Expenses Report", 14, 20);
    autoTable(doc, {
      head: [["Expense Type", "Date", "Amount"]],
      body: expenses.map((e) => [
        e.expenseType,
        new Date(e.date).toLocaleDateString("en-GB"),
        `₹${e.amount}`,
      ]),
      startY: 30,
    });
    doc.setFontSize(14);
    doc.text(`Total Amount: ₹${totalAmount}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save(`Hospital_Expenses_Report.pdf`);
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
          p: 2,
        }}
      >
        <Card
          sx={{
            maxWidth: 400,
            width: '100%',
            textAlign: 'center',
            p: 4,
            borderRadius: 4,
            boxShadow: 3,
            backgroundColor: '#fff',
          }}
        >
          <Typography variant="h4" sx={{ color: '#d32f2f', fontWeight: 600 }}>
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
      <Box sx={{ pt: { xs: 4, sm: 6, md: 15 }, px: { xs: 2, sm: 3, md: 14 }, maxWidth: 1200, mx: 'auto' }}>
        <Card sx={{ pt: 7, px: { xs: 2, sm: 5, md: 4 }, pb: 5, mb: 6,position: 'relative', overflow: 'visible', boxShadow: 2, borderRadius: 1 }}>
          <Box
            sx={{
              position: 'absolute',
              top: -30,
              left: '50%',
              transform: 'translateX(-50%)',
              bgcolor: '#1976d2',
              borderRadius: '50%',
              width: 60,
              height: 60,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 3,
              zIndex: 10,
            }}
          >
            <ExpenseIcon sx={{ color: '#fff', fontSize: 30 }} />
          </Box>

          <Typography
            variant="h5"
            fontWeight="bold"
            align="center"
            mb={3}
            sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}
          >
            Hospital Expenses List
          </Typography>

          {/* Responsive Filter + Buttons */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            alignItems="center"
            mb={2}
          >
            <TextField
              type="date"
              label="From"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              fullWidth={!fromDate}
              sx={{ maxWidth: { xs: '100%', sm: 150 } }}
            />
            <TextField
              type="date"
              label="To"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              fullWidth={!toDate}
              sx={{ maxWidth: { xs: '100%', sm: 150 } }}
            />
            <IconButton
              sx={{ bgcolor: '#00796b', color: '#fff', px: 2, borderRadius: 1 }}
              onClick={filterByDate}
            >
              View
            </IconButton>
            <IconButton
              sx={{ bgcolor: '#1e88e5', color: '#fff', px: 2, borderRadius: 1 }}
              onClick={generatePDF}
            >
              Download Report
            </IconButton>
          </Stack>

          <Typography
            variant="subtitle1"
            fontWeight="bold"
            align="center"
            sx={{ mt: 1, mb: 2, fontSize: { xs: '1rem', md: '1.125rem' } }}
          >
            Total Expenses: ₹{totalAmount}
          </Typography>

          {loading ? (
            <Box textAlign="center" py={5}>
              <CircularProgress color="primary" />
            </Box>
          ) : (
            <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#e0f2f1' }}>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                      Expense Type
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                      Date
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                      Amount
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {expenses.length > 0 ? (
                    expenses.map((expense) => (
                      <TableRow key={expense._id} hover>
                        <TableCell align="center">{expense.expenseType}</TableCell>
                        <TableCell align="center">
                          {new Date(expense.date).toLocaleDateString('en-GB')}
                        </TableCell>
                        <TableCell align="center">₹{expense.amount}</TableCell>
                        <TableCell align="center">
                          <IconButton onClick={(e) => handleActionClick(e, expense._id)}>
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl) && selectedId === expense._id}
                            onClose={handleClose}
                          >
                            <MenuItem
                              onClick={() => {
                                handleClose();
                                navigate(`/editExpenses/${expense._id}`);
                              }}
                            >
                              <EditIcon sx={{ color: '#1e88e5', mr: 1 }} /> Edit
                            </MenuItem>
                            <MenuItem
                              onClick={() => {
                                handleClose();
                                handleDelete(expense._id);
                              }}
                            >
                              <DeleteIcon sx={{ color: '#d32f2f', mr: 1 }} /> Delete
                            </MenuItem>
                            <MenuItem
                              onClick={() => {
                                handleClose();
                                if (expense.file) {
                                  const baseUrl = import.meta.env.VITE_API_BASE_URL;
                                  window.open(`${baseUrl}/uploads/expenses/${expense.file}`, '_blank');
                                } else {
                                  Swal.fire('No File', 'No file uploaded for this expense.', 'info');
                                }
                              }}
                            >
                              <FileIcon sx={{ color: '#00796b', mr: 1 }} /> View File
                            </MenuItem>
                          </Menu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        No expenses found.
                      </TableCell>
                    </TableRow>
                  )}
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

export default ExpensesList;
