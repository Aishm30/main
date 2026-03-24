import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Typography,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  CircularProgress,
  Card,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import Swal from "sweetalert2";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";

const AddExpenses = () => {
  const token = useSelector((state) => state.auth.token);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);

  const [expenseType, setExpenseType] = useState("");
  const [customExpense, setCustomExpense] = useState("");
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [isFileValid, setIsFileValid] = useState(true);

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


  const validateForm = () => {
    let tempErrors = {};
    if (!expenseType) tempErrors.expenseType = "Expense type is required";
    if (expenseType === "Miscellaneous" && !customExpense)
      tempErrors.customExpense = "Please enter expense name";
    if (!date) tempErrors.date = "Date is required";
    if (!amount) tempErrors.amount = "Amount is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
      if (!allowedTypes.includes(selectedFile.type)) {
        Swal.fire("Invalid File", "Only JPG, PNG, and PDF files are allowed.", "error");
        setFile(null);
        setPreview(null);
        setFileUrl(null);
        setIsFileValid(false);
        return;
      }

      setIsFileValid(true);
      setFile(selectedFile);
      const fileObjUrl = URL.createObjectURL(selectedFile);
      if (selectedFile.type === "application/pdf") {
        setFileUrl(fileObjUrl);
        setPreview(null);
      } else {
        setPreview(fileObjUrl);
        setFileUrl(null);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      Swal.fire("Validation Error", "Please fix the errors in the form.", "error");
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("expenseType", expenseType);
    formData.append("customExpense", customExpense);
    formData.append("date", date);
    formData.append("amount", amount);
    formData.append("description", description);
    if (file) formData.append("file", file);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/expenses/add`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 201) {
        Swal.fire("Success", "Expense submitted successfully!", "success");
        setExpenseType("");
        setCustomExpense("");
        setDate("");
        setAmount("");
        setDescription("");
        setFile(null);
        setPreview(null);
        setFileUrl(null);
        setErrors({});
      }
    } catch (error) {
      console.error("Error:", error);
      Swal.fire("Error", "Expense submission failed.", "error");
    } finally {
      setIsSubmitting(false);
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
      <Box
        sx={{
          minHeight: "100vh",
         // bgcolor: "#f4f6f8",
          pt: { xs: 28, sm: 24, md: 13 },
          pb: 6,
          px: 2,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Card
          sx={{
            width: "100%",
            maxWidth: 500,
            p: 4,
            pt: 7,
            mt: 4,
            borderRadius: 1,
            boxShadow: 4,
            position: "relative",
            overflow: "visible",
          }}
        >
          {/* Floating Centered Icon */}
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
              boxShadow: 3,
            }}
          >
            <UploadFileIcon sx={{ fontSize: 30, color: "#fff" }} />
          </Box>

          <Typography variant="h5" textAlign="center" fontWeight="bold" mb={3}>
            Add Expenses
          </Typography>

          <form onSubmit={handleSubmit}>
            <FormControl fullWidth margin="normal" error={!!errors.expenseType}>
              <InputLabel>Expense Type</InputLabel>
              <Select
                value={expenseType}
                onChange={(e) => setExpenseType(e.target.value)}
                label="Expense Type"
              >
                <MenuItem value="Current Bill">Current Bill</MenuItem>
                <MenuItem value="Internet Bill">Internet Bill</MenuItem>
                <MenuItem value="Rental">Rental</MenuItem>
                <MenuItem value="Miscellaneous">Miscellaneous</MenuItem>
              </Select>
              {errors.expenseType && (
                <Typography color="error" fontSize={12}>
                  {errors.expenseType}
                </Typography>
              )}
            </FormControl>

            {expenseType === "Miscellaneous" && (
              <TextField
                fullWidth
                label="Misc. Expense Name"
                margin="normal"
                value={customExpense}
                onChange={(e) => setCustomExpense(e.target.value)}
                error={!!errors.customExpense}
                helperText={errors.customExpense}
              />
            )}

            <TextField
              fullWidth
              type="date"
              label="Date"
              margin="normal"
              InputLabelProps={{ shrink: true }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              error={!!errors.date}
              helperText={errors.date}
            />

            <TextField
              fullWidth
              label="Amount"
              type="number"
              margin="normal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={!!errors.amount}
              helperText={errors.amount}
            />

            <TextField
              fullWidth
              label="Description (Optional)"
              multiline
              rows={2}
              margin="normal"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <Box mt={2}>
              <Button variant="outlined" component="label" fullWidth>
                Upload File
                <input hidden type="file" onChange={handleFileChange} />
              </Button>
              {!isFileValid && (
                <Typography color="error" fontSize={12}>
                  Invalid file type. Only JPG, PNG, and PDF allowed.
                </Typography>
              )}
              {file && file.type === "application/pdf" && fileUrl && (
                <Typography mt={1}>
                  <a href={fileUrl} target="_blank" rel="noreferrer" style={{ color: "blue" }}>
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
            </Box>

            <Box mt={4} textAlign="center">
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={isSubmitting || !isFileValid}
                sx={{ py: 1.5, fontWeight: "bold" }}
              >
                {isSubmitting ? <CircularProgress size={24} color="inherit" /> : "Submit Expense"}
              </Button>
            </Box>
          </form>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default AddExpenses;
