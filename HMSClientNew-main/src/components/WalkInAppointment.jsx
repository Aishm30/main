import React, { useState, useEffect } from "react";
import {
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Grid,
  Card,
  Typography,
  CircularProgress,
  Divider,
  Box,
  FormControl
} from "@mui/material";
import Swal from "sweetalert2";
import Select from "react-select";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import EventNoteIcon from "@mui/icons-material/EventNote";
import { logout } from "../redux/authSlice";


const WalkInAppointment = () => {
  const [formData, setFormData] = useState({
    mobile: "",
    name: "",
    age: "",
    gender: "",
    appointmentDate: "",
    reason: "",
    doctor: "",
    department: "",
    referBy: "",
    registerPatient: false,
    consultationFee: "",
    bloodGroup: "",
    bpLevel:"",
    oxygenLevel:"",
    appointmentType: "WalkIn",
  });

  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [patientFound, setPatientFound] = useState(false);
  const [loadingSlip, setLoadingSlip] = useState(false);
  const token = useSelector((state) => state.auth.token);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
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

  const genderOptions = ["Male", "Female", "Other"].map((g) => ({
    value: g,
    label: g,
  }));

  const bloodGroupOptions = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => ({
    value: bg,
    label: bg,
  }));

  const filteredDoctorOptions = formData.department
    ? doctors
        .filter((d) => d.department === formData.department)
        .map((d) => ({
          value: d._id,
          label: `${d.firstName} ${d.lastName} (${d.department})`,
        }))
    : [];

  const departmentOptions = departments.map((d) => ({
    value: d,
    label: d,
  }));

//   const selectStyles = {
//     control: (base) => ({
//       ...base,
//       minHeight: 52,
//       borderRadius: 8,
//       fontSize: 14,
//       minWidth:200,
//     }),
//     container: (base) => ({ ...base, width: "100%" }),
//     menu: (base) => ({ ...base, zIndex: 9999 }),
//   };

  const handleSearchChange = async (e) => {
  let value = e.target.value;

  // ✅ Sanitize: Keep only digits
  value = value.replace(/\D/g, "");

  // ✅ Limit to 10 digits
  if (value.length > 10) {
    value = value.slice(0, 10);
  }

  setSearchQuery(value);

  if (value.length === 10) {
    try {
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/patients/searchPatient?mobile=${value}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.code === 200) {
        const p = data.patient;
        setFormData((prev) => ({
          ...prev,
          name: p.name,
          age: p.age,
          gender: p.gender,
          mobile: value,
          bloodGroup: p.bloodGroup,
          registerPatient: false,
        }));
        setPatientFound(true);
      } else {
        setPatientFound(false);
      }
    } catch {
      Swal.fire("Error", "Fetching patient failed", "error");
      setPatientFound(false);
    }
  } else {
    setPatientFound(false);
  }
};


  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/staff/DoctorList`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (data.code === 200) {
          setDoctors(data.data);
          const uniqueDepts = [...new Set(data.data.map((d) => d.department))].filter(Boolean);
          setDepartments(uniqueDepts);
        } else {
          Swal.fire("Error", "Failed to fetch doctors", "error");
        }
      } catch {
        Swal.fire("Error", "Error loading data", "error");
      }
    };
    fetchStaff();
  }, []);

  const validateForm = () => {
    const today = new Date().toISOString().split("T")[0];
    const errs = {};

    if (!/^\d{10}$/.test(formData.mobile)) errs.mobile = "10-digit mobile required";
    if (!formData.name) errs.name = "Name required";
    if (!formData.age || isNaN(formData.age) || formData.age <= 0) errs.age = "Valid age required";
    if (!formData.gender) errs.gender = "Gender required";
    if (!formData.appointmentDate) errs.appointmentDate = "Date required";
    else if (formData.appointmentDate < today) errs.appointmentDate = "Date can't be in past";
    if (!formData.department) errs.department = "Department required";
    if (!formData.consultationFee || isNaN(formData.consultationFee) || formData.consultationFee <= 0)
      errs.consultationFee = "Valid fee required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 56,
    height: 56,
    minWidth: 223,
    maxWidth: 223,
    borderColor: state.isFocused ? "#1976d2" : base.borderColor,
    boxShadow: "none",
    "&:hover": { borderColor: "#1976d2" },
  }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 9999,
  }),
};



  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (
      (name === "mobile" && !/^\d{0,10}$/.test(value)) ||
      (name === "name" && !/^[A-Za-z _-]*$/.test(value)) ||
      (name === "age" && !/^\d{0,3}$/.test(value)) ||
      (name === "consultationFee" && !/^\d{0,5}$/.test(value)) ||
      (name === "referBy" && !/^[A-Za-z _-]*$/.test(value))
    )
      return;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(formData)
    if (!validateForm()) return Swal.fire("Error", "Fix form errors", "error");

    setLoading(true);
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/appointments/createAppointment`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.code === 201) {
        const appointmentId = data.appointment.appointmentID;
        Swal.fire("Success", "Appointment booked", "success");

        confirmAlert({
          message: "Generate appointment slip?",
          buttons: [
            {
              label: "Yes",
              onClick: async () => {
                setLoadingSlip(true);
                try {
                  const res = await axios.get(
                    `${import.meta.env.VITE_API_BASE_URL}/appointments/generateAppointmentPdf/${appointmentId}`,
                    { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" }
                  );
                  const pdfBlob = new Blob([res.data], { type: "application/pdf" });
                  const pdfUrl = URL.createObjectURL(pdfBlob);
                  window.open(pdfUrl, "_blank");
                } catch {
                  Swal.fire("Error", "Slip generation failed", "error");
                } finally {
                  setLoadingSlip(false);
                }
              },
            },
            { label: "No", onClick: () => Swal.fire("Skipped", "No slip generated", "info") },
          ],
        });

        setFormData({
          mobile: "",
          name: "",
          age: "",
          gender: "",
          appointmentDate: "",
          reason: "",
          doctor: "",
          department: "",
          referBy: "",
          registerPatient: false,
          consultationFee: "",
          bloodGroup: "",
          bpLevel:"",
          oxygenLevel:"",
          appointmentType: "WalkIn",
        });
        setSearchQuery("");
        setPatientFound(false);
      } else {
        Swal.fire("Error", data.message, "error");
      }
    } catch {
      Swal.fire("Error", "Submission failed", "error");
    } finally {
      setLoading(false);
    }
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
        maxWidth: { xs: "95%", sm: 800 },
        mx: "auto",
        mt: { xs: 16, sm: 18 },
        mb: 6,
        px: { xs: 2, sm: 3 },
      }}
    >
      <Card
        sx={{
          p: { xs: 2, sm: 4 },
          borderRadius: 3,
          boxShadow: 3,
          position: "relative",
          overflow: "visible",
        }}
      >
        {/* Circular Icon */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 60,
            height: 60,
            bgcolor: "#1e88e5",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1,
          }}
        >
          <EventNoteIcon sx={{ fontSize: 40, color: "#ffffff" }} />
        </Box>

        <Typography variant="h5" align="center" gutterBottom sx={{ mt: 5 }}>
          Walk-In Appointment
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Grid container columns={12} spacing={2}>
  <Grid sx={{ gridColumn: 'span 12' }}>
    <TextField
      label="Search by Mobile"
      fullWidth
      value={searchQuery}
      onChange={handleSearchChange}
      inputProps={{
        inputMode: "numeric",
        maxLength: 10,
      }}
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>

  {/* Row 1 */}
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Mobile"
      name="mobile"
      value={formData.mobile}
      onChange={handleChange}
      error={!!errors.mobile}
      helperText={errors.mobile}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Name"
      name="name"
      value={formData.name}
      onChange={handleChange}
      error={!!errors.name}
      helperText={errors.name}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <FormControl fullWidth error={!!errors.gender}>
      <Select
        options={genderOptions}
        value={genderOptions.find((g) => g.value === formData.gender)}
        onChange={(opt) =>
          setFormData({ ...formData, gender: opt?.value || "" })
        }
        placeholder="Gender"
        styles={customSelectStyles}
        menuPortalTarget={document.body}
      />
      {errors.gender && (
        <Typography color="error" variant="caption">
          {errors.gender}
        </Typography>
      )}
    </FormControl>
  </Grid>

  {/* Row 2 */}
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Age"
      name="age"
      value={formData.age}
      onChange={handleChange}
      error={!!errors.age}
      helperText={errors.age}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <FormControl fullWidth error={!!errors.department}>
      <Select
        options={departmentOptions}
        value={
          departmentOptions.find((opt) => opt.value === formData.department) || null
        }
        onChange={(opt) =>
          setFormData({
            ...formData,
            department: opt?.value || "",
            doctor: "", // Clear doctor when department changes
          })
        }
        placeholder="Department"
        styles={customSelectStyles}
        menuPortalTarget={document.body}
      />
      {errors.department && (
        <Typography color="error" variant="caption">
          {errors.department}
        </Typography>
      )}
    </FormControl>
  </Grid>

  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <FormControl fullWidth>
      <Select
        options={filteredDoctorOptions}
        value={
          filteredDoctorOptions.find((opt) => opt.value === formData.doctor) || null
        }
        onChange={(opt) =>
          setFormData({ ...formData, doctor: opt?.value || "" })
        }
        placeholder="Doctor"
        styles={customSelectStyles}
        menuPortalTarget={document.body}
      />
    </FormControl>
  </Grid>

  {/* Row 3 */}
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <FormControl fullWidth>
      <Select
        options={bloodGroupOptions}
        value={bloodGroupOptions.find(
          (opt) => opt.value === formData.bloodGroup
        )}
        onChange={(opt) =>
          setFormData({ ...formData, bloodGroup: opt?.value || "" })
        }
        placeholder="Blood Group"
        styles={customSelectStyles}
        menuPortalTarget={document.body}
      />
    </FormControl>
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Consultation Fee"
      name="consultationFee"
      value={formData.consultationFee}
      onChange={handleChange}
      error={!!errors.consultationFee}
      helperText={errors.consultationFee}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      type="date"
      name="appointmentDate"
      label="Appointment Date"
      value={formData.appointmentDate}
      onChange={handleChange}
      InputLabelProps={{ shrink: true }}
      error={!!errors.appointmentDate}
      helperText={errors.appointmentDate}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>

  {/* Row 4 */}
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Refer By"
      name="referBy"
      value={formData.referBy}
      onChange={handleChange}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Bp Level"
      name="bpLevel"
      value={formData.bpLevel}
      onChange={handleChange}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>
  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }}>
    <TextField
      label="Oxygen Level"
      name="oxygenLevel"
      value={formData.oxygenLevel}
      onChange={handleChange}
      fullWidth
      InputProps={{ sx: { height: 56 } }}
    />
  </Grid>

  <Grid sx={{ gridColumn: 'span 12' }}>
    <TextField
      label="Reason for Consultation"
      name="reason"
      value={formData.reason}
      onChange={handleChange}
      multiline
      rows={3}
      fullWidth
    />
  </Grid>

  <Grid
    sx={{
      gridColumn: 'span 12',
      display: "flex",
      justifyContent: "center",
    }}
  >
    <FormControlLabel
      control={
        <Checkbox
          name="registerPatient"
          checked={formData.registerPatient}
          onChange={handleChange}
        />
      }
      label="Register this Patient"
    />
  </Grid>

  <Grid
    sx={{
      gridColumn: 'span 12',
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      justifyContent: "center",
      alignItems: "center",
      gap: 2,
      mt: 2,
    }}
  >
    <Button
      variant="contained"
      size="large"
      onClick={handleSubmit}
      disabled={loading}
      sx={{ width: { xs: "100%", sm: 223 }, height: 56 }}
    >
      {loading ? <CircularProgress size={24} /> : "Book Appointment"}
    </Button>
    <Button
      variant="outlined"
      size="large"
      color="secondary"
      onClick={() => window.location.reload()}
      sx={{ width: { xs: "100%", sm: 223 }, height: 56 }}
    >
      Cancel
    </Button>
  </Grid>
</Grid>

      </Card>

      {/* Slip loader */}
      {loadingSlip && (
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
    </Box>
    <Footer />
  </>
);
};

export default WalkInAppointment;