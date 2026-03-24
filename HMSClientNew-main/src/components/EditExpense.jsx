import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Swal from "sweetalert2";
import {
  Box,
  Grid,
  TextField,
  Typography,
  Button,
  CircularProgress,
  Card,
  MenuItem,
  FormControl,
  InputLabel,
  Select as MuiSelect,
} from "@mui/material";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";


const EditExpense = () => {
  const { expensesID } = useParams(); // ✅ MATCHED route param
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [expense, setExpense] = useState({
    expenseType: "",
    customExpense: "",
    date: "",
    amount: "",
    description: "",
    file: null,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isFileValid, setIsFileValid] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  

  // Online/offline detection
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
    const fetchExpense = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/expenses/getExpense/${expensesID}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const expenseData = response.data.data;
        let expenseType = expenseData.expenseType || "";
        let customExpense = "";

        if (expenseType.startsWith("Miscellaneous-")) {
          customExpense = expenseType.split("Miscellaneous-")[1];
          expenseType = "Miscellaneous";
        }

        const formattedDate = expenseData.date
          ? new Date(expenseData.date).toISOString().split("T")[0]
          : "";

        setExpense({
          ...expenseData,
          expenseType,
          customExpense,
          date: formattedDate,
        });

        if (expenseData.file) {
          const filePath = `${import.meta.env.VITE_API_BASE_URL}/uploads/expenses/${expenseData.file}`;
          expenseData.file.endsWith(".pdf") ? setFileUrl(filePath) : setPreview(filePath);
        }
      } catch {
        Swal.fire("Error", "Failed to load expense details.", "error");
      } finally {
        setLoading(false);
      }
    };

    if (expensesID) fetchExpense();
  }, [expensesID, token]);

  const handleChange = (e) => {
    setExpense({ ...expense, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
      if (!allowedTypes.includes(selectedFile.type)) {
        Swal.fire("Invalid File", "Only JPG, JPEG, PNG, and PDF files are allowed.", "error");
        setIsFileValid(false);
        return;
      }
      setIsFileValid(true);
      setExpense({ ...expense, file: selectedFile });

      const url = URL.createObjectURL(selectedFile);
      selectedFile.type === "application/pdf" ? setFileUrl(url) : setPreview(url);
    }
  };

  const validateForm = () => {
    let newErrors = {};
    if (!expense.expenseType) newErrors.expenseType = "Expense Type is required";
    if (expense.expenseType === "Miscellaneous" && !expense.customExpense)
      newErrors.customExpense = "Custom expense name is required";
    if (!expense.date) newErrors.date = "Date is required";
    if (!expense.amount || isNaN(expense.amount) || expense.amount <= 0)
      newErrors.amount = "Valid amount is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);

    const formData = new FormData();
    Object.keys(expense).forEach((key) => formData.append(key, expense[key]));

    if (expense.expenseType === "Miscellaneous" && expense.customExpense) {
      formData.set("expenseType", `Miscellaneous-${expense.customExpense}`);
    }

    try {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/expenses/update/${expensesID}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      Swal.fire("Success", "Expense updated successfully!", "success");
      setTimeout(() => navigate("/expensesList"), 1000);
    } catch {
      Swal.fire("Error", "Failed to update expense.", "error");
      setSubmitting(false);
    }
  };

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
      <Box sx={{ mt: 12, px: 2, minHeight: "100vh" }}>
        {!isOnline && (
          <Typography textAlign="center" color="error" fontWeight="bold" mb={2}>
            You are offline
          </Typography>
        )}

        <Grid container columns={12} sx={{ justifyContent: "center" }}>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 10', md: 'span 6', lg: 'span 5' } }}>
    <Card sx={{ p: 4, boxShadow: 3 }}>
      <Typography
        variant="h5"
        fontWeight="bold"
        gutterBottom
        textAlign="center"
      >
        Edit Expense
      </Typography>

      {loading ? (
        <Typography align="center">Loading...</Typography>
      ) : (
        <Box component="form" onSubmit={handleSubmit}>
          <FormControl fullWidth margin="normal" error={!!errors.expenseType}>
            <InputLabel>Expense Type</InputLabel>
            <MuiSelect
              name="expenseType"
              value={expense.expenseType}
              label="Expense Type"
              onChange={handleChange}
            >
              <MenuItem value="Current Bill">Current Bill</MenuItem>
              <MenuItem value="Internet Bill">Internet Bill</MenuItem>
              <MenuItem value="Rental">Rental</MenuItem>
              <MenuItem value="Miscellaneous">Miscellaneous</MenuItem>
            </MuiSelect>
            {errors.expenseType && (
              <Typography color="error" fontSize={12}>
                {errors.expenseType}
              </Typography>
            )}
          </FormControl>

          {expense.expenseType === "Miscellaneous" && (
            <TextField
              fullWidth
              label="Miscellaneous Expense Name"
              name="customExpense"
              margin="normal"
              value={expense.customExpense}
              onChange={handleChange}
              error={!!errors.customExpense}
              helperText={errors.customExpense}
            />
          )}

          <TextField
            fullWidth
            type="date"
            label="Date"
            name="date"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={expense.date}
            onChange={handleChange}
            error={!!errors.date}
            helperText={errors.date}
          />

          <TextField
            fullWidth
            type="number"
            label="Amount"
            name="amount"
            margin="normal"
            value={expense.amount}
            onChange={handleChange}
            error={!!errors.amount}
            helperText={errors.amount}
          />

          <TextField
            fullWidth
            label="Description (Optional)"
            name="description"
            multiline
            rows={3}
            margin="normal"
            value={expense.description}
            onChange={handleChange}
          />

          <Button
            variant="outlined"
            component="label"
            fullWidth
            sx={{ mt: 2 }}
          >
            Upload File
            <input hidden type="file" onChange={handleFileChange} />
          </Button>

          {!isFileValid && (
            <Typography color="error" fontSize={12} mt={1}>
              Invalid file type. Only JPG, PNG, and PDF allowed.
            </Typography>
          )}

          {fileUrl && (
            <Typography mt={1}>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: "blue" }}
              >
                View PDF
              </a>
            </Typography>
          )}

          {preview && (
            <Box mt={2} display="flex" justifyContent="center">
              <img
                src={preview}
                alt="Preview"
                style={{ width: 100, height: 100, borderRadius: 8 }}
              />
            </Box>
          )}

          <Box mt={4} textAlign="center">
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submitting || !isFileValid}
              sx={{ px: 5, py: 1.5 }}
            >
              {submitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Update Expense"
              )}
            </Button>
          </Box>
        </Box>
      )}
    </Card>
  </Grid>
</Grid>


      </Box>
      <Footer />
    </>
  );
};

export default EditExpense;
