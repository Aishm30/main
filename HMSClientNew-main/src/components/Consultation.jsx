import React, { useEffect, useState, useRef } from "react";

// Routing and Redux
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

// Axios for HTTP requests
import axios from "axios";

// Alert library
import Swal from "sweetalert2";

// Material UI Components
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Divider,
  TextField,
  Select,
  MenuItem,
  Grid,
  Checkbox,
  ListItemText,
  FormControlLabel,
  Button,
  IconButton,
  CircularProgress,
  Paper,
  Avatar
} from "@mui/material";

// Material UI Icons
import {
  Add,
  Delete,
  Person,
  Phone,
  Wc,
  CalendarToday,
  Info
} from "@mui/icons-material";

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import Bloodtype from "@mui/icons-material/Bloodtype";
import MonitorHeart from "@mui/icons-material/MonitorHeart";
import Favorite from "@mui/icons-material/Favorite";

// Custom layout components
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { logout } from "../redux/authSlice";


export default function Consultation() {
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { token, isAuthenticated, role } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const formRef = useRef();

  const [appointmentDetails, setAppointmentDetails] = useState(null);
  const [tabletOptions, setTabletOptions] = useState([]);
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [labTestOptions, setLabTestOptions] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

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

  const [formData, setFormData] = useState({
    appointmentID: "",
    patientId: "",
    doctorId: "",
    prescription: [
      {
        tabletName: "",
        days: "",
        dosage: { morning: "", afternoon: "", evening: "" },
      },
    ],
    diagnosis: [],
    labTests: [],
    consultationDate: "",
    additionalNotes: "",
    ipd: false,
    followUp: "",        // ⬅️ For selected option
    customFollowUp: "",  // ⬅️ For manually typed option

  });

  const [open, setOpen] = useState(0);
  const [loading, setLoading] = useState(false);

  const dosageOptions = [
    { value: "0", label: "0" },
    { value: "½", label: "½" },
    { value: "1", label: "1" },
  ];

  

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          setLoading(true);
          const response = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL}/appointments/doctorAppointment`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          


console.log(response.data)
          if (response.data.code === 200 && response.data.appointment) {
            const appointment = response.data.appointment;
            console.log(response.data.appointment);
            setFormData((prev) => ({
  ...prev,
  doctorId: appointment.doctor, // ✅ already staffCode
  patientId: typeof appointment.patientID === "object" ? appointment.patientID._id : appointment.patientID,
  consultationDate: appointment.appointmentDate,
  appointmentID: appointment._id, // ✅ Correct MongoDB ObjectId
}));

            setAppointmentDetails(appointment);
          } else {
            console.error("No appointment found for today.");
          }
        }
      } catch (error) {
        console.error("Error fetching appointment data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchTablets = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/prescriptions/mediciensQuantity`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.tablets && Array.isArray(response.data.tablets)) {
      setTabletOptions(
        response.data.tablets.map((tablet) => ({
          value: tablet.tabletName,
          label: `${tablet.tabletName} (Available: ${tablet.totalQuantity})`,
        }))
      );
    }
  } catch (error) {
    console.error("Error fetching tablet data:", error);
  }
};


    const fetchDiagnosis = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/diagnosis/getDiagnosis`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.code === 200 && response.data.diagnosisDetails) {
          setDiagnosisOptions(
            response.data.diagnosisDetails.map((diagnosis) => ({
              value: diagnosis.testNames,
              label: diagnosis.testNames,
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching diagnosis data:", error);
      }
    };

    const fetchLabTests = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/labtests/getLabTests`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.code === 200 && response.data.labTestDetails) {
          setLabTestOptions(
            response.data.labTestDetails.map((test) => ({
              value: test.testName,
              label: test.testName,
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching lab test data:", error);
      }
    };

    fetchAppointment();
    fetchTablets();
    fetchDiagnosis();
    fetchLabTests();
  }, []);

  const handleAdditionalNotesChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      additionalNotes: e.target.value,
    }));
  };

  const handlePrescriptionChange = (index, field, value) => {
    const updatedPrescriptions = [...formData.prescription];
    updatedPrescriptions[index][field] = value;
    setFormData((prev) => ({
      ...prev,
      prescription: updatedPrescriptions,
    }));
  };

  const addPrescription = () => {
    setFormData((prev) => ({
      ...prev,
      prescription: [
        ...prev.prescription,
        {
          tabletName: "",
          days: "",
          dosage: { morning: "", afternoon: "", evening: "" },
        },
      ],
    }));
  };

  const handleDosageChange = (index, time, value) => {
    const updatedPrescriptions = [...formData.prescription];
    updatedPrescriptions[index].dosage[time] = value;
    setFormData((prev) => ({
      ...prev,
      prescription: updatedPrescriptions,
    }));
  };

  const handleDiagnosisChange = (event) => {
    const selectedValues = event.target.value;
    setFormData((prev) => ({
      ...prev,
      diagnosis: selectedValues,
    }));
  };

  const handleLabTestsChange = (selectedOptions) => {
    const selectedValues = selectedOptions.target.value;
    setFormData((prev) => ({
      ...prev,
      labTests: selectedValues,
    }));
  };

  const handleIpdChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      ipd: e.target.checked,
    }));
  };

  const removePrescription = (index) => {
    setFormData((prevData) => ({
      ...prevData,
      prescription: prevData.prescription.filter((_, i) => i !== index),
    }));
  };

//new code
// ✅ Function to calculate follow-up date from consultation date
const calculateFollowUpDate = (baseDate, duration) => {
  if (!baseDate || !duration || isNaN(new Date(baseDate).getTime())) return "N/A";

  const date = new Date(baseDate);
  const num = parseInt(duration.replace(/\D/g, ""), 10); // extract number

  if (duration.includes("day")) {
    date.setDate(date.getDate() + num);
  } else if (duration.includes("month")) {
    date.setMonth(date.getMonth() + num);
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

  const handleSubmit = async (e) => {
    e.preventDefault();

    const hasPrescriptionEntry = formData.prescription.some(
      (prescription) =>
        prescription.tabletName ||
        prescription.days ||
        prescription.dosage.morning ||
        prescription.dosage.afternoon ||
        prescription.dosage.evening
    );

    const isPrescriptionFilled = formData.prescription.some(
      (prescription) =>
        prescription.tabletName &&
        prescription.days &&
        prescription.dosage.morning &&
        prescription.dosage.afternoon &&
        prescription.dosage.evening
    );

    const isDiagnosisFilled = formData.diagnosis.length > 0;
    const isLabTestFilled = formData.labTests.length > 0;

    if (!hasPrescriptionEntry && !isDiagnosisFilled && !isLabTestFilled) {
      Swal.fire(
        "Validation Error",
        "Please fill at least one of Prescription, Diagnosis, or Lab Tests.",
        "warning"
      );
      return;
    }

    for (let i = 0; i < formData.prescription.length; i++) {
      const prescription = formData.prescription[i];
      if (
        prescription.tabletName ||
        prescription.days ||
        prescription.dosage.morning ||
        prescription.dosage.afternoon ||
        prescription.dosage.evening
      ) {
        if (
          !prescription.tabletName ||
          !prescription.days ||
          !prescription.dosage.morning ||
          !prescription.dosage.afternoon ||
          !prescription.dosage.evening
        ) {
          Swal.fire(
            "Validation Error",
            `All fields are required for prescription ${i + 1}.`,
            "error"
          );
          return;
        }
      }
    }
    const finalFollowUp =
  formData.followUp === "Type manually"
    ? formData.customFollowUp
    : formData.followUp;

    const updatedFormData = {
  ...formData,
    followUp: finalFollowUp,  // ✅ Use calculated follow-up text with date
  prescription: isPrescriptionFilled ? formData.prescription : [],
};

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/consultations/createConsultation`,
        updatedFormData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.code === 201) {
        Swal.fire("Success", "Consultation added successfully!", "success");

        if (appointmentDetails && appointmentDetails._id) {
          const closeResponse = await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/appointments/closeAppointment/${appointmentDetails._id}`,
            {reason: "Consultation completed"},
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          if (closeResponse.data.code !== 200) {
            Swal.fire("Warning", "Failed to close the appointment.", "warning");
          }
        }

        setFormData({
          appointmentID: "",
          patientId: "",
          doctorId: "",
          prescription: [],
          diagnosis: [],
          labTests: [],
          consultationDate: "",
          additionalNotes: "",
          ipd: false,
          followUp: "",        // ⬅️ For selected option
          customFollowUp: "",
        });

        setAppointmentDetails(null);
        setTabletOptions([]);
        setDiagnosisOptions([]);
        setLabTestOptions([]);
      } else {
        Swal.fire(
          "Error",
          response.data.error || "Failed to create consultation.",
          "error"
        );
      }
    } catch (error) {
      console.error("Error submitting consultation:", error);
      Swal.fire("Error", "Error submitting consultation.", "error");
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
        <Card sx={{ maxWidth: 400, p: 4, borderRadius: 4, textAlign: "center" }}>
          <Typography variant="h4" gutterBottom sx={{ color: "#d32f2f", fontWeight: 600 }}>
            🚫 Offline
          </Typography>
          <Typography variant="body1" color="text.secondary">
            You are currently offline. Please check your internet connection and try again.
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

    <Box sx={{ pt: { xs: 12, sm: 14 }, px: 2, maxWidth: 900, mx: "auto" }}>
      <Box sx={{ position: "relative", mb: 6 }}>
        {/* Floating Icon */}
        <Box
          sx={{
            position: "absolute",
            top: { xs: -32, sm: -40 },
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 2,
          }}
        >
          <Avatar sx={{ bgcolor: "primary.main", width: 64, height: 64 }}>
            <MedicalServicesIcon fontSize="large" />
          </Avatar>
        </Box>

        {/* Main Card */}
        <Card sx={{ borderRadius: 3, boxShadow: 6, pt: 6 }}>
        {appointmentDetails ? (
          <CardContent>
            {/* Title */}
            <Typography variant="h4" align="center" gutterBottom fontWeight="bold">
              Consultation
            </Typography>

            {/* Patient Info */}
            {appointmentDetails && (
              <Paper sx={{ p: 2, mb: 3, backgroundColor: "#e3f2fd" }}>
                <Grid container spacing={2} alignItems="center">
  {/* Row 1 */}
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <Person sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Patient:</strong>&nbsp;{appointmentDetails.name}
    </Typography>
  </Grid>
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <Phone sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Mobile:</strong>&nbsp;{appointmentDetails.mobile}
    </Typography>
  </Grid>
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <Wc sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Gender:</strong>&nbsp;{appointmentDetails.gender}
    </Typography>
  </Grid>
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <CalendarToday sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Date:</strong>&nbsp;
      {new Date(appointmentDetails.appointmentDate).toLocaleDateString("en-GB")}
    </Typography>
  </Grid>

  {/* Row 2 */}
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <Bloodtype sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Blood Group:</strong>&nbsp;{appointmentDetails.bloodGroup}
    </Typography>
  </Grid>
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <MonitorHeart sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>BP:</strong>&nbsp;{appointmentDetails.bpLevel}
    </Typography>
  </Grid>
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <Favorite sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Oxygen:</strong>&nbsp;{appointmentDetails.oxygenLevel}
    </Typography>
  </Grid>
  <Grid sx={{ gridColumn: { xs: "1 / -1", sm: "span 6", md: "span 3" } }}>
    <Typography display="flex" alignItems="center">
      <Info sx={{ color: "#42a5f5", mr: 1 }} fontSize="small" />
      <strong>Reason:</strong>&nbsp;{appointmentDetails.reason}
    </Typography>
  </Grid>
</Grid>

              </Paper>
            )}

            {/* Tabs */}
            <Tabs
              value={activeTab}
              onChange={(e, newVal) => setActiveTab(newVal)}
              centered
              variant="fullWidth"
              sx={{ mb: 3 }}
            >
              {["Prescription", "Diagnosis", "Lab Tests"].map((label) => (
                <Tab
                  key={label}
                  label={
                    <Typography
                      sx={{
                        fontWeight: "normal",
                        fontSize: { xs: "0.85rem", sm: "1rem" },
                      }}
                    >
                      {label}
                    </Typography>
                  }
                />
              ))}
            </Tabs>

            <Typography variant="h6" align="center" gutterBottom fontWeight="bold">
              {["Add Prescription", "Add Diagnosis", "Add Lab Tests"][activeTab]}
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <form onSubmit={handleSubmit}>
              {/* Prescription Tab */}
              {activeTab === 0 && (
                <Box>
                  {formData.prescription.map((item, index) => (
                    <Grid 
  container 
  columns={{ xs: 12, sm: 12 }} 
  spacing={2} 
  key={index} 
  alignItems="center"
  sx={{ mb: 2 }}
>
  <Grid 
    sx={{
      gridColumn: { xs: 'span 12', sm: 'span 6' },
    }}
  >
    <Select
      fullWidth
      value={item.tabletName}
      onChange={(e) => handlePrescriptionChange(index, "tabletName", e.target.value)}
      displayEmpty
    >
      <MenuItem disabled value="">
        <em>Select Tablet</em>
      </MenuItem>
      {tabletOptions.map((opt) => (
        <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
      ))}
    </Select>
  </Grid>

  <Grid 
    sx={{
      gridColumn: { xs: 'span 6', sm: 'span 3' },
    }}
  >
    <TextField
      fullWidth
      label="Days"
      value={item.days}
      onChange={(e) => handlePrescriptionChange(index, "days", e.target.value)}
    />
  </Grid>

  <Grid 
    sx={{
      gridColumn: { xs: 'span 12', sm: 'span 9' },
    }}
  >
    <Grid 
      container 
      columns={12} 
      spacing={1}
    >
      {["morning", "afternoon", "evening"].map((time) => (
        <Grid 
          key={time}
          sx={{ gridColumn: 'span 4' }}
        >
          <Select
            fullWidth
            value={item.dosage[time]}
            onChange={(e) => handleDosageChange(index, time, e.target.value)}
            displayEmpty
          >
            <MenuItem disabled value="">
              <em>{time}</em>
            </MenuItem>
            {dosageOptions.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </Grid>
      ))}
    </Grid>
  </Grid>

  <Grid 
    sx={{
      gridColumn: { xs: 'span 12', sm: 'span 3' },
    }}
  >
    <IconButton color="error" onClick={() => removePrescription(index)}>
      <Delete />
    </IconButton>
  </Grid>
</Grid>



                  ))}
                  <Button variant="outlined" fullWidth startIcon={<Add />} onClick={addPrescription}>
                    Add Tablet
                  </Button>
                </Box>
              )}

              {/* Diagnosis Tab */}
              {activeTab === 1 && (
                <Box>
                  <Select
                    multiple
                    fullWidth
                    value={formData.diagnosis}
                    onChange={handleDiagnosisChange}
                    displayEmpty
                    renderValue={(selected) =>
                      selected.length ? selected.join(", ") : <em>Select Diagnosis</em>
                    }
                  >
                    {diagnosisOptions.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        <Checkbox checked={formData.diagnosis.includes(opt.value)} />
                        <ListItemText primary={opt.label} />
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
              )}

              {/* Lab Test Tab */}
              {activeTab === 2 && (
                <Box>
                  <Select
                    multiple
                    fullWidth
                    value={formData.labTests}
                    onChange={handleLabTestsChange}
                    displayEmpty
                    renderValue={(selected) =>
                      selected.length ? selected.join(", ") : <em>Select Lab Tests</em>
                    }
                  >
                    {labTestOptions.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        <Checkbox checked={formData.labTests.includes(opt.value)} />
                        <ListItemText primary={opt.label} />
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
              )}

{/* Follow-Up Visit Dropdown */}
<Box mt={3}>
  <Typography variant="subtitle1" gutterBottom fontWeight="bold">
    Patient Should Visit Again
  </Typography>

  <Select
    fullWidth
    value={formData.followUp}
    onChange={(e) => {
      const selected = e.target.value;
      setFormData((prev) => ({
        ...prev,
        followUp: selected,
        customFollowUp: "",
      }));
    }}
    displayEmpty
  >
    <MenuItem disabled value="">
      <em>Select follow-up duration</em>
    </MenuItem>
    <MenuItem value="After 7 days">After 7 days</MenuItem>
    <MenuItem value="After 10 days">After 10 days</MenuItem>
    <MenuItem value="After 15 days">After 15 days</MenuItem>
    <MenuItem value="After 1 month">After 1 month</MenuItem>
    <MenuItem value="After 3 months">After 3 months</MenuItem>
    <MenuItem value="After 6 months">After 6 months</MenuItem>
    <MenuItem value="Type manually">Type manually</MenuItem>
  </Select>

  {/* Show calculated date below dropdown */}
  {formData.followUp && formData.followUp !== "Type manually" && (
    <Box mt={1}>
      <Typography variant="body2" color="text.secondary">
        Exact follow-up date:{" "}
        <strong>
          {calculateFollowUpDate(formData.consultationDate, formData.followUp)}
        </strong>
      </Typography>
    </Box>
  )}

  {formData.followUp === "Type manually" && (
    <Box mt={2}>
      <TextField
        fullWidth
        label="Enter follow-up duration manually"
        value={formData.customFollowUp}
        onChange={(e) =>
          setFormData((prev) => ({
            ...prev,
            customFollowUp: e.target.value,
          }))
        }
        placeholder="e.g., After 20 days"
      />
    </Box>
  )}
</Box>

      {/* Notes */}
              <Box mt={3}>
                <TextField
                  label="Additional Notes"
                  multiline
                  rows={4}
                  fullWidth
                  value={formData.additionalNotes}
                  onChange={handleAdditionalNotesChange}
                  placeholder="Any specific instructions..."
                />
              </Box>

              {/* IPD Checkbox */}
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.ipd}
                    onChange={handleIpdChange}
                    color="primary"
                  />
                }
                label="IPD Required"
                sx={{ mt: 2 }}
              />

              {/* Submit */}
              {/* Submit */}
<Box mt={4} textAlign="center">
  {loading ? (
    <CircularProgress />
  ) : (
    <Button
      type="submit"
      variant="contained"
      color="primary"
      sx={{ width: { xs: "100%", sm: "50%", md: "40%" } }}
    >
      Submit
    </Button>
  )}
</Box>
</form>
</CardContent>
) : loading ? ( // <--- SHOW LOADING WHEN APPOINTMENTDETAILS IS NULL AND STILL LOADING
  <Box sx={{ p: 4, textAlign: "center" }}>
    <CircularProgress />
  </Box>
) : (
  // No appointment found
  <Box sx={{ p: 4, textAlign: "center" }}>
    <Typography variant="h6">No Appointment Scheduled</Typography>
  </Box>
)}
</Card>
</Box>

    </Box>

    <Footer />
  </>
);



}