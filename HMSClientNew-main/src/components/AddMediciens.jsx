import React, { useState, useEffect } from "react";
import ReactSelect from 'react-select';

import {
  Box,
  Card,
  Typography,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Paper,
  Divider,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import Swal from "sweetalert2";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import { logout } from "../redux/authSlice";

const Mediciens = () => {
  const token = useSelector((state) => state.auth.token);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);

  const [loading, setLoading] = useState(false);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const navigate = useNavigate();

  const [tablets, setTablets] = useState([
    { tabletName: "", quantity: "", dosageMg: "" },
  ]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
 const [date, setDate] = useState(() => {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().split("T")[0];
});

  const [showAddTabletModal, setShowAddTabletModal] = useState(false);
const [newTabletName, setNewTabletName] = useState("");
const [selectedTabletIndex, setSelectedTabletIndex] = useState(null);

  const [medicineList, setMedicineList] = useState([]);
  const medicineOptions = medicineList.map((med) => ({
  value: med,
  label: med,
}));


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
  // ✅ Fetch available medicines when token is valid
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${token}` },
        };
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/prescriptions/tablets`,
          config
        );
        if (response.data && Array.isArray(response.data.tabletNames)) {
          setMedicineList(response.data.tabletNames);
        }
      } catch (error) {
        console.error("Error fetching medicines:", error);
      }
    };

    if (isTokenValid) {
      fetchMedicines();
    }
  }, [isTokenValid, token]);

  const handleTabletChange = (index, e) => {
    const { name, value } = e.target;
    const updatedTablets = [...tablets];
    updatedTablets[index][name] = value;
    setTablets(updatedTablets);
  };

  const handleAddTablet = () => {
    setTablets([...tablets, { tabletName: "", quantity: "", dosageMg: "" }]);
  };

  const handleRemoveTablet = (index) => {
    const updatedTablets = tablets.filter((_, i) => i !== index);
    setTablets(updatedTablets);
  };

  const validate = () => {
    return (
      date.trim() &&
      tablets.every(
        (t) => t.tabletName.trim() && t.quantity.trim() && t.dosageMg.trim()
      )
    );
  };

  const submitHandler = async () => {
    setLoading(true);
    setError("");

    if (!validate()) {
      setError("All tablet fields and date are required.");
      setLoading(false);
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const prescriptionsData = tablets.map((tablet) => ({
        tabletName: tablet.tabletName,
        quantity: tablet.quantity,
        dosageMg: tablet.dosageMg,
        description,
        stockDate: date,
      }));

      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/prescriptions/addpharmaprescriptions`,
        prescriptionsData,
        config
      );

      await Swal.fire({
        icon: "success",
        title: "Prescriptions added successfully!",
        showConfirmButton: false,
        timer: 2000,
      });

      setTablets([{ tabletName: "", quantity: "", dosageMg: "" }]);
      setDescription("");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: "Error submitting form. Try again.",
      });
    } finally {
      setLoading(false);
    }
  };
  const handleAddNewTablet = () => {
  if (newTabletName.trim() === "") return;

  // Add new tablet to the medicine list
  setMedicineList((prev) => [...prev, newTabletName]);

  // Update tablet name in the selected row
  if (selectedTabletIndex !== null) {
    const updatedTablets = [...tablets];
    updatedTablets[selectedTabletIndex].tabletName = newTabletName;
    setTablets(updatedTablets);
  }

  // Clear modal input and close
  setNewTabletName("");
  setShowAddTabletModal(false);
};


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
        mt: { xs: 10, sm: 12 },
        px: { xs: 2, sm: 4 },
        py: { xs: 4, md: 6 },
        position: "relative",
        minHeight: "100vh",
        zIndex: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 935 }}>
          <Paper
            elevation={3}
            sx={{
              pt: 10,
              px: { xs: 3, sm: 5 },
              pb: 5,
              borderRadius: 4,
              backgroundColor: "#fff",
              border: "1px solid #e0e0e0",
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.1)",
              position: "relative",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: "-40px",
                left: "50%",
                transform: "translateX(-50%)",
                bgcolor: "#1e88e5",
                borderRadius: "50%",
                width: 75,
                height: 75,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: 4,
              }}
            >
              <MedicalServicesIcon sx={{ fontSize: 38, color: "#fff" }} />
            </Box>

            <Typography
              variant="h5"
              align="center"
              fontWeight="bold"
              sx={{ mb: 2 }}
            >
              Purchase Medicines
            </Typography>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2} direction="column">
  <Grid sx={{ gridColumn: 'span 12' }}>
    <TextField
      fullWidth
      label="Order Date"
      type="date"
      value={date}
      onChange={(e) => setDate(e.target.value)}
      InputLabelProps={{ shrink: true }}
      size="small"
    />
  </Grid>

  {tablets.map((tablet, index) => (
    <Grid container spacing={2} alignItems="center" key={index}>
      <Grid sx={{ gridColumn: 'span 6' }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Box sx={{ width: 200 }}>
            <ReactSelect
              placeholder="Tablet Name"
              options={medicineOptions}
              value={
                medicineOptions.find(
                  (opt) => opt.value === tablet.tabletName
                ) || null
              }
              onChange={(selectedOption) => {
                const updatedTablets = [...tablets];
                updatedTablets[index].tabletName = selectedOption
                  ? selectedOption.value
                  : "";
                setTablets(updatedTablets);
              }}
              isClearable
              menuPortalTarget={document.body}
              styles={{
                menuPortal: (base) => ({
                  ...base,
                  zIndex: 9999,
                }),
              }}
            />
          </Box>
          <Button
            size="small"
            sx={{ ml: 1, minWidth: 0, px: 1 }}
            onClick={() => {
              setShowAddTabletModal(true);
              setSelectedTabletIndex(index);
            }}
            variant="outlined"
          >
            Save Tablet
          </Button>
        </Box>
      </Grid>

      <Grid sx={{ gridColumn: 'span 2' }}>
        <TextField
          fullWidth
          size="small"
          label="Qty"
          name="quantity"
          type="number"
          value={tablet.quantity}
          onChange={(e) => handleTabletChange(index, e)}
        />
      </Grid>

      <Grid sx={{ gridColumn: 'span 2' }}>
        <TextField
          fullWidth
          size="small"
          label="Dosage"
          name="dosageMg"
          type="number"
          value={tablet.dosageMg}
          onChange={(e) => handleTabletChange(index, e)}
        />
      </Grid>

      <Grid
        sx={{
          gridColumn: 'span 2',
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <IconButton
          aria-label="delete"
          onClick={() => handleRemoveTablet(index)}
          disabled={tablets.length === 1}
        >
          <DeleteIcon sx={{ color: 'red' }} />
        </IconButton>
      </Grid>
    </Grid>
  ))}

  <Grid sx={{ gridColumn: 'span 12' }}>
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <Button
        fullWidth
        variant="outlined"
        onClick={handleAddTablet}
        sx={{ mb: 2 }}
      >
        Add Another Tablet
      </Button>
    </Box>
  </Grid>

  <Grid sx={{ gridColumn: 'span 12' }}>
    <TextField
      fullWidth
      label="Description"
      multiline
      minRows={3}
      value={description}
      onChange={(e) => setDescription(e.target.value)}
    />
  </Grid>

  {error && (
    <Grid sx={{ gridColumn: 'span 12' }}>
      <Typography color="error" variant="body2">
        {error}
      </Typography>
    </Grid>
  )}

  <Grid sx={{ gridColumn: 'span 12' }}>
    <Button
      fullWidth
      variant="contained"
      onClick={submitHandler}
      disabled={loading}
      sx={{
        backgroundColor: "#1e88e5",
        color: "#fff",
        fontWeight: "bold",
        "&:hover": { backgroundColor: "#1565c0" },
      }}
    >
      {loading ? (
        <CircularProgress size={24} color="inherit" />
      ) : (
        "Add Medicines"
      )}
    </Button>
  </Grid>
</Grid>

          </Paper>
        </Box>
      </Box>
    </Box>

    {/* ✅ Add Tablet Dialog */}
    <Dialog open={showAddTabletModal} onClose={() => setShowAddTabletModal(false)}>
      <DialogTitle>Add New Tablet</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Tablet Name"
          type="text"
          fullWidth
          value={newTabletName}
          onChange={(e) => setNewTabletName(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowAddTabletModal(false)}>Cancel</Button>
        <Button variant="contained" onClick={handleAddNewTablet}>
          Add
        </Button>
      </DialogActions>
    </Dialog>

    <Footer />
  </>
);

};

export default Mediciens;
