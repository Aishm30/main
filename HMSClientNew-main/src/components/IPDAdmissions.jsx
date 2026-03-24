import {
  Box, Card, CardContent, Typography, TextField, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, Select,
  MenuItem, FormControl, InputLabel, Grid, IconButton, TableContainer, Menu,
  Table, TableHead, TableRow, TableCell, TableBody, Paper, Stack, List, ListItem, ListItemText
} from '@mui/material';

import {
  DialogTitle as DialogTitleMui,
  DialogContent as DialogContentMui,
  DialogActions as DialogActionsMui
} from '@mui/material';

import BedIcon from '@mui/icons-material/Bed';
import PersonIcon from '@mui/icons-material/Person';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import HotelIcon from '@mui/icons-material/Hotel';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ReactSelect from 'react-select';

import axios from 'axios';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import React, { useEffect, useState } from 'react';




const IPDAdmissions = () => {
  const { token, sessionId } = useSelector((state) => state.auth);
  const [consultations, setConsultations] = useState([]);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [wards, setWards] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);

  const [wardId, setWardId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [bedId, setBedId] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [expectedDischargeDate, setExpectedDischargeDate] = useState('');

  const [open, setOpen] = useState(false);

  const [openFollowUpDialog, setOpenFollowUpDialog] = useState(false);
const [selectedAdmissionForFollowUp, setSelectedAdmissionForFollowUp] = useState(null);
const [vitals, setVitals] = useState({ bp: '', temp: '', pulse: '', o2: '', notes: '' });
const [followUps, setFollowUps] = useState([]);
const [menuAnchorEl, setMenuAnchorEl] = useState(null);
const [selectedConsult, setSelectedConsult] = useState(null);
const [prescription, setPrescription] = useState([
  {
    tabletName: "",
    days: "",
    dosage: { morning: "", afternoon: "", evening: "" },
  },
]);
const [hospitalProfile, setHospitalProfile] = useState({});

const [openDischargeDialog, setOpenDischargeDialog] = useState(false);

const [selectedPatient, setSelectedPatient] = useState({});
const [selectedAdmission, setSelectedAdmission] = useState({});


const [dischargeData, setDischargeData] = useState({
  presentingComplaints: '',
  keyFindings: '',
  course: '',
  payment: ''
});



const dosageOptions = [
  { value: "0", label: "0" },
  { value: "½", label: "½" },
  { value: "1", label: "1" },
];




const addPrescription = () => {
  setPrescription((prev) => [
    ...prev,
    {
      tabletName: "",
      days: "",
      dosage: { morning: "", afternoon: "", evening: "" },
    },
  ]);
};

// Convert image URL to base64
const getBase64Image = (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = url;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(null);
  });
};


const handlePrescriptionChange = (index, key, value) => {
  const updated = [...prescription];
  updated[index][key] = value;
  setPrescription(updated);
};



 const fetchConsultations = async () => {
  try {
    const res = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/ipdMarkedConsultations`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-session-id': sessionId
        },
        params: {
          ...(search && { search }),
          ...(date && { date }),
        }
      }
    );
    setConsultations(res.data.consultations || []);
  } catch (err) {
    Swal.fire('Error', err?.response?.data?.message || 'Failed to fetch consultations', 'error');
  }
};


 const fetchWards = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/ipd/getWards`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });
    setWards(res.data.wards || []); // ✅ fixed here
  } catch (err) {
    console.error(err);
  }
};

  const fetchRooms = async (wardId) => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/ipd/rooms/byWard/${wardId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-session-id': sessionId
        }
      });
      setRooms(res.data.rooms || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBeds = async (roomId) => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/ipd/beds/available/${roomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-session-id': sessionId
        }
      });
      setBeds(res.data.beds || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdmitClick = (consultation) => {
    setSelectedConsultation(consultation);
    setWardId('');
    setRoomId('');
    setBedId('');
    setAdmissionDate('');
    setExpectedDischargeDate('');
    setRooms([]);
    setBeds([]);
    setOpen(true);
  };

 const handleDischargeClick = async (consult) => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/admission/${consult.admission._id}`
    );

    if (!res.ok) {
      throw new Error(`Failed to fetch admission: ${res.status}`);
    }

    const data = await res.json();

    // Calculate bed charges
    const admissionDateObj = new Date(data.admissionDate);
const dischargeDateObj = new Date(); // today

// Keep only the date part, drop the time part
const admissionDateOnly = new Date(
  admissionDateObj.getFullYear(),
  admissionDateObj.getMonth(),
  admissionDateObj.getDate()
);

const dischargeDateOnly = new Date(
  dischargeDateObj.getFullYear(),
  dischargeDateObj.getMonth(),
  dischargeDateObj.getDate()
);

// Calculate days stayed (inclusive of admission date)
let daysStayed =
  Math.floor(
    (dischargeDateOnly - admissionDateOnly) / (1000 * 60 * 60 * 24)
  ) + 1;

if (daysStayed < 1) daysStayed = 1;

const bedCharges = (data.wardChargesPerDay || 0) * daysStayed;

setDischargeData({
  ...data,
  admissionId: data._id,
  dischargeDate: dischargeDateOnly.toISOString().split("T")[0],
  daysStayed,
  bedCharges,
  additionalCharges: [],
  payment: bedCharges
});

    setOpenDischargeDialog(true);
  } catch (err) {
    console.error("Error fetching admission details:", err);
  }
};

const handleDownloadDischarge = async (admissionId) => {
  try {
    const token = localStorage.getItem("token");

    // Fetch discharge details from backend
    const { data } = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/getDischarge/${admissionId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const discharge = data?.discharge;
    if (!discharge) {
      Swal.fire("No Data", "No discharge details found for this admission", "info");
      return;
    }

    // Prepare hospital logo
    const logoPath = hospitalProfile?.logo
      ? `${import.meta.env.VITE_API_BASE_URL}/uploads/hospitallogo/${hospitalProfile.logo}`
      : `${import.meta.env.VITE_API_BASE_URL}/uploads/hospitallogo/hospilogi.jpg`;
    const base64Logo = await getBase64Image(logoPath);

    // Start PDF
    const doc = new jsPDF();

    // Hospital Header
    if (base64Logo) doc.addImage(base64Logo, "PNG", 14, 10, 30, 30);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(hospitalProfile?.hospitalName || "Hospital", 105, 20, { align: "center" });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Phone: ${hospitalProfile?.hospitalPhone || ""}`, 105, 26, { align: "center" });
    doc.text(`Email: ${hospitalProfile?.hospitalEmail || ""}`, 105, 31, { align: "center" });

    doc.setLineWidth(0.5);
    doc.line(14, 38, 195, 38);

    // Date
    const today = new Date().toLocaleString();
    doc.setFontSize(12);
    doc.text(`Date: ${today}`, 14, 45);

    // Patient Info
    doc.text(`Patient: ${discharge?.patientId?.name || ""}`, 14, 52);
    doc.text(
      `Doctor: ${discharge?.doctorId?.firstName || ""} ${discharge?.doctorId?.lastName || ""}`,
      14, 59
    );
    doc.text(`Department: ${discharge?.department || ""}`, 14, 66);
    doc.text(`Mobile: ${discharge?.mobileNumber || ""}`, 14, 73);

    // Dates
    doc.text(`Admission Date: ${new Date(discharge?.admissionDate).toLocaleDateString()}`, 14, 80);
    doc.text(`Discharge Date: ${new Date(discharge?.dischargeDate).toLocaleDateString()}`, 14, 87);

    // Start yPos after dates
    let yPos = 94;

    // MLC / FIR first
    if (discharge?.mlcNumber) {
      doc.text(`MLC Number: ${discharge.mlcNumber}`, 14, yPos);
      yPos += 7;
    }

    if (discharge?.firNumber) {
      doc.text(`FIR Number: ${discharge.firNumber}`, 14, yPos);
      yPos += 7;
    }

    // Presenting Complaints
    doc.setFont("helvetica", "bold");
    doc.text("Presenting Complaints:", 14, yPos);
    doc.setFont("helvetica", "normal");
    doc.text(discharge?.presentingComplaints || "N/A", 14, yPos + 6, { maxWidth: 180 });
    yPos += 36;

    // Key Findings
    doc.setFont("helvetica", "bold");
    doc.text("Key Findings:", 14, yPos);
    doc.setFont("helvetica", "normal");
    doc.text(discharge?.keyFindings || "N/A", 14, yPos + 6, { maxWidth: 180 });
    yPos += 36;

    // Course in Hospital
    doc.setFont("helvetica", "bold");
    doc.text("Course in Hospital:", 14, yPos);
    doc.setFont("helvetica", "normal");
    doc.text(discharge?.course || "N/A", 14, yPos + 6, { maxWidth: 180 });
    yPos += 36;

    // Payment Info
    const charges = [];

if (dischargeData?.bedCharges) {
  charges.push(["Bed Charges", `₹${dischargeData.bedCharges}`]);
}

if (dischargeData?.additionalCharges?.length) {
  dischargeData.additionalCharges.forEach(charge => {
    charges.push([charge.name, `₹${charge.amount}`]);
  });
}

charges.push(["Total Payment", `₹${dischargeData.payment}`]);

autoTable(doc, {
  startY: 208,
  head: [["Description", "Amount"]],
  body: charges,
  theme: "grid"
});


    // Footer
    doc.line(14, 270, 195, 270);
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.text("This is a system-generated discharge summary", 105, 276, { align: "center" });

    // Save PDF
    doc.save(`Discharge_${discharge?.patientId?.name || "Patient"}.pdf`);

  } catch (err) {
    console.error("❌ Error generating discharge PDF:", err);
    Swal.fire("Error", "Failed to download discharge PDF", "error");
  }
};




const handleDischargeSubmit = async () => {
  try {
    const url = `${import.meta.env.VITE_API_BASE_URL}/ipd/discharge/${dischargeData.admissionId}`;

    const payload = {
      ...dischargeData,
      mobileNumber: dischargeData.patientId?.mobile,
      department: dischargeData.department,
    };

    console.log("🔵 Discharge POST URL:", url);
    console.log("🟢 Discharge data sent:", payload);

    const res = await fetch(url, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify(payload)
    });

    console.log("🟡 Response status:", res.status);
    console.log("🟡 Response URL:", res.url);
    console.log("🟡 Response text:", await res.text());

     if (!res.ok) {
      Swal.fire({
        icon: "error",
        title: "Discharge Failed",
        text: data.error || "Something went wrong while discharging the patient.",
      });
      throw new Error(data.error || "Failed to discharge");
    }

     Swal.fire({
      icon: "success",
      title: "Patient Discharged",
      text: "The patient has been successfully discharged.",
      timer: 2000,
      showConfirmButton: false,
    });

    await handleDownloadDischarge(dischargeData.admissionId);


    setOpenDischargeDialog(false);
    fetchConsultations();
  } catch (err) {
    console.error("🔴 handleDischargeSubmit error:", err);

        Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message || "Something went wrong!",
    });
  }
};




 const handleAdmitSubmit = async () => {
  if (!wardId || !roomId || !bedId || !admissionDate || !expectedDischargeDate) {
    return Swal.fire({
      title: 'Validation Error',
      text: 'Please fill all required fields',
      icon: 'warning',
      customClass: {
        popup: 'swal2-zfix'
      }
    });
  }

  try {
    await axios.post(`${import.meta.env.VITE_API_BASE_URL}/ipd/admitPatient`, {
      consultationId: selectedConsultation._id,
      wardId,
      roomId,
      bedId,
      admissionDate,
      expectedDischargeDate,
      CreatedBy: 'admin',
      IPaddress: '0.0.0.0',
      sessionId
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });

    setOpen(false); // ✅ First, close the modal
    // ✅ Wait a short moment to let modal visually close
    setTimeout(() => {
      Swal.fire({
        title: 'Success',
        text: 'Patient admitted successfully',
        icon: 'success',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'swal2-zfix'
        }
      });
    }, 200); // 200ms delay works well

    fetchConsultations(); // ✅ Refresh consultation list
  } catch (err) {
      console.error("Admit Error:", err);
    setOpen(false); // ❗️Also close on error to avoid same issue

    setTimeout(() => {
      Swal.fire({
        title: 'Error',
        text: err?.response?.data?.message || 'Admission failed',
        icon: 'error',
        customClass: {
          popup: 'swal2-zfix'
        }
      });
    }, 200);
  }
};

  useEffect(() => {
    fetchConsultations();
    fetchWards();
  }, []);

  useEffect(() => {
    if (wardId) fetchRooms(wardId);
  }, [wardId]);

  useEffect(() => {
    if (roomId) fetchBeds(roomId);
  }, [roomId]);

  const [tabletOptions, setTabletOptions] = useState([]);

useEffect(() => {
  const fetchTablets = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/prescriptions/mediciensQuantity`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-session-id': sessionId,
        },
      });

      // Format options for react-select
const options = response.data.tablets.map((t) => ({
  label: `${t.tabletName} (Available: ${t.totalQuantity})`,
  value: t.tabletName,
}));


      setTabletOptions(options);
    } catch (err) {
      console.error("Failed to fetch tablets:", err);
    }
  };

  fetchTablets();
}, []);


  const handleOpenFollowUp = async (admissionId) => {
  if (!admissionId) {
    console.error("Admission ID is missing");
    return;
  }

  setSelectedAdmissionForFollowUp({ _id: admissionId });
  setOpenFollowUpDialog(true);

  try {
    const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/ipd/getFollowUps/${admissionId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId,
      },
    });
    setFollowUps(response.data.followUps || []);
  } catch (error) {
    console.error("Error fetching follow-ups", error.response?.data || error.message);
  }
};
const handleMenuOpen = (event, consult) => {
  setMenuAnchorEl(event.currentTarget);
  setSelectedConsult(consult);
};

const handleMenuClose = () => {
  setMenuAnchorEl(null);
  setSelectedConsult(null);
};


const handleFollowUpSubmit = async () => {
  if (!selectedAdmissionForFollowUp) return;

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/addFollowUp`,
      {
        bp: vitals.bp,
        temperature: vitals.temp, // ✅ match backend
        pulse: vitals.pulse,
        oxygen: vitals.o2, // ✅ match backend
        notes: vitals.notes,
        followUpDate: new Date().toISOString(),
        admissionId: selectedAdmissionForFollowUp._id,
        prescription: prescription.filter(p => p.tabletName && p.days), // ✅ remove empty entries
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );

    setFollowUps(prev => [response.data.followUp, ...prev]);
    setVitals({ bp: "", temp: "", pulse: "", o2: "", notes: "" });
    setPrescription([{ tabletName: "", days: "", dosage: { morning: "", afternoon: "", evening: "" } }]);
    setOpenFollowUpDialog(false);
    Swal.fire("Saved!", "Follow-up added successfully", "success");
  } catch (err) {
    console.error("Error saving follow-up:", err.response?.data || err.message);
    Swal.fire("Error!", "Failed to save follow-up", "error");
  }
};

const handleDosageChange = (index, time, value) => {
  const updated = [...prescription];
  updated[index].dosage[time] = value;
  setPrescription(updated);
};

const fetchHospitalProfile = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/profile/getprofile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  setHospitalProfile(res.data?.data || {});
};

  useEffect(() => {
    fetchHospitalProfile();
  }, []);


const handleDownloadFollowUps = async (admissionId) => {
  try {
    const token = localStorage.getItem("token");

    // Fetch follow-up data (to get patient & doctor info)
    const { data } = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/getFollowUps/${admissionId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const followUps = data.followUps;

    if (!followUps || followUps.length === 0) {
      Swal.fire("No Data", "No follow-ups found for this admission", "info");
      return;
    }

    const first = followUps[0]; // For patient & doctor info

    // Prepare hospital logo
    const logoPath = hospitalProfile?.logo
      ? `${import.meta.env.VITE_API_BASE_URL}/uploads/hospitallogo/${hospitalProfile.logo}`
      : `${import.meta.env.VITE_API_BASE_URL}/uploads/hospitallogo/hospilogi.jpg`;
    const base64Logo = await getBase64Image(logoPath);

    // Start PDF
    const doc = new jsPDF();

    // Hospital Header
    if (base64Logo) doc.addImage(base64Logo, "PNG", 14, 10, 30, 30);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(hospitalProfile?.hospitalName || "Hospital", 105, 20, { align: "center" });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Phone: ${hospitalProfile?.hospitalPhone || ""}`, 105, 26, { align: "center" });
    doc.text(`Email: ${hospitalProfile?.hospitalEmail || ""}`, 105, 31, { align: "center" });

    doc.setLineWidth(0.5);
    doc.line(14, 38, 195, 38);

    // Date
    const today = new Date().toLocaleString();
    doc.setFontSize(12);
    doc.text(`Date: ${today}`, 14, 45);

    // Patient Info
    doc.text(`Patient: ${first.admissionId?.patientId?.name || ""}`, 14, 52);
    doc.text(
      `Doctor: ${first.admissionId?.doctorId?.firstName || ""} ${first.admissionId?.doctorId?.lastName || ""}`,
      14, 59
    );
    doc.text(
      `Ward/Room/Bed: ${first.admissionId?.ward?.name || ""} / ${first.admissionId?.room?.roomNumber || ""} / ${first.admissionId?.bed?.bedNumber || ""}`,
      14, 66
    );

    // Doctor's Remarks Section
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Doctor's Remarks:", 14, 80);


    // Save PDF
    doc.save(`FollowUps_${first?.admissionId?.patientId?.name || "Patient"}.pdf`);

  } catch (err) {
    console.error("❌ Error generating follow-up PDF:", err);
    Swal.fire("Error", "Failed to download follow-up PDF", "error");
  }
};




return (
  <>
    <Header />
    <Sidebar />

    {/* Properly Centered Container */}
    <Box
      sx={{
        mt: '64px',
        px: 2,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: '900px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4" fontWeight="bold" gutterBottom align="center" sx={{ mt: 3 }}>
          🛏️ IPD Admissions
        </Typography>

        {/* Search Card */}
        <Card
          sx={{
            mb: 3,
            p: 1,
            boxShadow: 1,
            width: '100%',
            maxWidth: 788,
          }}
        >
          <Box
            display="flex"
            flexDirection={{ xs: 'column', sm: 'row' }}
            gap={2}
            alignItems={{ sm: 'flex-end' }}
          >
            <TextField
              label="Search Patient/Doctor"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              variant="outlined"
            />
            <TextField
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              fullWidth
              variant="outlined"
            />
            <Button
              variant="contained"
              onClick={fetchConsultations}
              sx={{ height: '56px' }}
            >
              Search
            </Button>
          </Box>
        </Card>

        {/* Consultations Card */}
        <Card
          sx={{
            boxShadow: 3,
            width: '100%',
            maxWidth: 800,
            mb: 3,
          }}
        >
          <TableContainer component={Paper}>
  <Table>
    <TableHead>
      <TableRow>
        <TableCell><b>Patient</b></TableCell>
        <TableCell><b>Doctor</b></TableCell>
        <TableCell><b>Date</b></TableCell>
        <TableCell><b>Actions</b></TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {consultations.map((consult) => (
        <TableRow key={consult._id}>
          <TableCell>
            {consult.patientId?.name || 'N/A'}
          </TableCell>
          <TableCell>
            {`${consult.doctorId?.firstName || ''} ${consult.doctorId?.lastName || ''}`.trim() || 'N/A'}
          </TableCell>
          <TableCell>
            {new Date(consult.createdAt).toLocaleString()}
          </TableCell>
          <TableCell>
<>
  <IconButton onClick={(e) => handleMenuOpen(e, consult)}>
    <MoreVertIcon />
  </IconButton>

  <Menu
    anchorEl={menuAnchorEl}
    open={Boolean(menuAnchorEl && selectedConsult?._id === consult._id)}
    onClose={handleMenuClose}
  >
    <MenuItem
      onClick={() => {
        handleAdmitClick(selectedConsult);
        handleMenuClose();
      }}
      disabled={selectedConsult?.isAdmitted}
    >
      <Button
        variant="contained"
        size="small"
        fullWidth
        disabled={selectedConsult?.isAdmitted}
        sx={{ backgroundColor: '#4caf50', color: '#fff', width: '100%' }}
      >
        {selectedConsult?.isAdmitted ? 'Admitted' : 'Admit'}
      </Button>
    </MenuItem>

    <MenuItem
      onClick={() => {
        handleOpenFollowUp(selectedConsult.admission?._id);
        handleMenuClose();
      }}
      disabled={!selectedConsult?.isAdmitted}
    >
      <Button
        variant="contained"
        size="small"
        fullWidth
        sx={{ backgroundColor: '#2196f3', color: '#fff', width: '100%' }}
      >
        Follow-Up
      </Button>
    </MenuItem>

    <MenuItem
      onClick={() => {
        handleDischargeClick(selectedConsult);
        handleMenuClose();
      }}
      disabled={!selectedConsult?.isAdmitted}
    >
      <Button
        variant="contained"
        size="small"
        fullWidth
        sx={{ backgroundColor: '#ff9800', color: '#fff', width: '100%' }}
      >
        Discharge
      </Button>
    </MenuItem>

    <MenuItem
      onClick={() => {
        handleDownloadFollowUps(selectedConsult.admission?._id);
        handleMenuClose();
      }}
      disabled={!selectedConsult?.isAdmitted}
    >
      <Button
        variant="contained"
        size="small"
        fullWidth
        sx={{ backgroundColor: '#9c27b0', color: '#fff', width: '100%' }}
      >
        Download Follow-Ups
      </Button>
    </MenuItem>
  </Menu>
</>


</TableCell>

        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
        </Card>

        <Dialog open={openFollowUpDialog} onClose={() => setOpenFollowUpDialog(false)} maxWidth="sm" fullWidth>
  <DialogTitle>Add Follow-Up</DialogTitle>
  <DialogContent>
    <Grid container spacing={2} sx={{ mt: 1 }}>
      <Grid item xs={6}><TextField fullWidth label="BP" value={vitals.bp} onChange={(e) => setVitals({ ...vitals, bp: e.target.value })} /></Grid>
      <Grid item xs={6}><TextField fullWidth label="Temp" value={vitals.temp} onChange={(e) => setVitals({ ...vitals, temp: e.target.value })} /></Grid>
      <Grid item xs={6}><TextField fullWidth label="Pulse" value={vitals.pulse} onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })} /></Grid>
      <Grid item xs={6}><TextField fullWidth label="O2" value={vitals.o2} onChange={(e) => setVitals({ ...vitals, o2: e.target.value })} /></Grid>
      <Grid item xs={12}><TextField fullWidth multiline rows={3} label="Notes" value={vitals.notes} onChange={(e) => setVitals({ ...vitals, notes: e.target.value })} /></Grid>
      <Grid item xs={12}><TextField fullWidth label="Date" value={new Date().toLocaleString()} disabled /></Grid>
    {prescription.map((item, index) => (
  <Box key={index} sx={{ mb: 2, border: "1px solid #ccc", p: 2, borderRadius: 2 }}>
    <ReactSelect
      options={tabletOptions}
      value={tabletOptions.find((opt) => opt.value === item.tabletName)}
      onChange={(selectedOption) =>
        handlePrescriptionChange(index, "tabletName", selectedOption.value)
      }
      placeholder="Select Tablet"
      menuPortalTarget={document.body}
      styles={{
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
      }}
    />

    {/* Row 1: Days and Morning */}
    <Grid container spacing={2} sx={{ mt: 2 }}>
      <Grid item xs={6}>
        <TextField
          label="Days"
          value={item.days}
          onChange={(e) => handlePrescriptionChange(index, "days", e.target.value)}
          fullWidth
        />
      </Grid>
      <Grid item xs={6}>
        <Select
          fullWidth
          value={item.dosage.morning}
          onChange={(e) => handleDosageChange(index, "morning", e.target.value)}
          displayEmpty
        >
          <MenuItem disabled value="">
            <em>Morning</em>
          </MenuItem>
          {dosageOptions.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </Grid>
    </Grid>

    {/* Row 2: Afternoon and Evening */}
    <Grid container spacing={2} sx={{ mt: 1 }}>
      <Grid item xs={6}>
        <Select
          fullWidth
          value={item.dosage.afternoon}
          onChange={(e) => handleDosageChange(index, "afternoon", e.target.value)}
          displayEmpty
        >
          <MenuItem disabled value="">
            <em>Afternoon</em>
          </MenuItem>
          {dosageOptions.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </Grid>

      <Grid item xs={6}>
        <Select
          fullWidth
          value={item.dosage.evening}
          onChange={(e) => handleDosageChange(index, "evening", e.target.value)}
          displayEmpty
        >
          <MenuItem disabled value="">
            <em>Evening</em>
          </MenuItem>
          {dosageOptions.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </Grid>
    </Grid>
  </Box>
))}




<Button
  variant="outlined"
  fullWidth
  onClick={addPrescription}
  sx={{ mt: 1 }}
>
  + Add More Prescription
</Button>


    </Grid>

    <Typography variant="h6" sx={{ mt: 3 }}>Follow-Up History</Typography>
    <List dense>
  {followUps.length > 0 ? followUps.map((fu, index) => (
    <ListItem key={index} divider alignItems="flex-start">
      <ListItemText
        primary={`${new Date(fu.followUpDate).toLocaleString()} - BP: ${fu.bp}, Temp: ${fu.temp}, Pulse: ${fu.pulse}, O2: ${fu.o2}`}
        secondary={
          <>
            <Typography variant="body2" color="text.secondary">{fu.notes}</Typography>

            {Array.isArray(fu.prescription) && fu.prescription.length > 0 && (
              <Box mt={1}>
                <Typography variant="body2" fontWeight="bold">Prescriptions:</Typography>
                <List dense disablePadding>
                  {fu.prescription.map((tab, i) => (
                    <ListItem key={i} disableGutters>
                      <ListItemText
                        primary={`${tab.tabletName} - ${tab.days} day(s)`}
                        secondary={`Dosage: Morning - ${tab.dosage?.morning || 0}, Afternoon - ${tab.dosage?.afternoon || 0}, Evening - ${tab.dosage?.evening || 0}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </>
        }
      />
    </ListItem>
  )) : (
    <Typography variant="body2" color="text.secondary">No previous follow-ups</Typography>
  )}
</List>

  </DialogContent>
  <DialogActions>
    <Button onClick={() => setOpenFollowUpDialog(false)}>Cancel</Button>
    <Button onClick={handleFollowUpSubmit} variant="contained">Submit</Button>
  </DialogActions>
</Dialog>


        {/* Admit Modal */}
        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
  <DialogTitle fontWeight="bold">Admit Patient</DialogTitle>

  <DialogContent dividers>
    <Grid container spacing={2}>
      {/* Admission Date */}
      <Grid item xs={12} md={3}>
        <TextField
          label="Admission Date"
          type="date"
          value={admissionDate}
          onChange={(e) => setAdmissionDate(e.target.value)}
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      {/* Expected Discharge Date */}
      <Grid item xs={12} md={3}>
        <TextField
          label="Expected Discharge Date"
          type="date"
          value={expectedDischargeDate}
          onChange={(e) => setExpectedDischargeDate(e.target.value)}
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      {/* Ward Selection */}
      <Grid item xs={12} md={3}>
        <FormControl fullWidth>
          <InputLabel>Ward</InputLabel>
          <Select
            value={wardId}
            label="Ward"
            onChange={(e) => {
              setWardId(e.target.value);
              setRoomId('');
              setBedId('');
            }}
            sx={{ minWidth: 200 }}
          >
            {wards.map((ward) => (
              <MenuItem key={ward._id} value={ward._id}>
                {ward.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      {/* Room Selection */}
      <Grid item xs={12} md={3}>
        <FormControl fullWidth>
          <InputLabel>Room</InputLabel>
          <Select
            value={roomId}
            label="Room"
            onChange={(e) => {
              setRoomId(e.target.value);
              setBedId('');
            }}
            sx={{ minWidth: 200 }}
          >
            {rooms.map((room) => (
              <MenuItem key={room._id} value={room._id}>
                {room.roomNumber}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  </DialogContent>

  {/* Beds Grid: Moved here, after form content */}
  {wardId && roomId && beds.length > 0 && (
    <Box
      sx={{
        background: '#f9f9f9',
        px: 3,
        py: 3,
        borderTop: '1px solid #ccc',
      }}
    >
      <Typography variant="h6" sx={{ mb: 2, textAlign: 'center' }}>
        Select an Available Bed
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        {beds.map((bed) => {
          const isSelected = bedId === bed._id;
          const isOccupied = bed.isOccupied;

          return (
            <Box
              key={bed._id}
              sx={{
                width: 80,
                height: 80,
                borderRadius: 2,
                border: isSelected ? '3px solid #1976d2' : '1px solid #ccc',
                backgroundColor: isOccupied
                  ? '#ef9a9a' // red for occupied
                  : '#a5d6a7', // green for available
                color: isOccupied ? '#fff' : '#000',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                cursor: isOccupied ? 'not-allowed' : 'pointer',
                opacity: isOccupied ? 0.6 : 1,
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: !isOccupied && '#81c784',
                },
              }}
              onClick={() => !isOccupied && setBedId(bed._id)}
            >
              <HotelIcon />
              <Typography variant="caption">{bed.bedNumber}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  )}

  <DialogActions sx={{ px: 3, py: 2 }}>
    <Button onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="contained" onClick={handleAdmitSubmit}>
      Submit
    </Button>
  </DialogActions>
</Dialog>

<Dialog
  open={openDischargeDialog}
  onClose={() => setOpenDischargeDialog(false)}
  maxWidth="sm"
  fullWidth
>
  <DialogTitle>Discharge Patient</DialogTitle>
  <DialogContent>
    <Grid container spacing={2} sx={{ mt: 1 }}>
      {/* Auto-filled fields */}
        <Grid size={12}>
    <TextField fullWidth label="Patient Name" value={dischargeData.patientId?.name || ''} disabled />
  </Grid>
      <Grid size={12}>
        <TextField fullWidth label="Patient ID" value={dischargeData.patientId?.patientID || ''} disabled />
      </Grid>
      <Grid size={12}>
        <TextField fullWidth label="Mobile No" value={dischargeData.patientId?.mobile || ''} disabled />
      </Grid>
      <Grid size={12}>
        <TextField fullWidth label="IPD Admission ID" value={dischargeData.ipdAdmissionId || ''} disabled />
      </Grid>
      <Grid size={12}>
        <TextField fullWidth label="Doctor Name" value={dischargeData.doctorName || ''} disabled />
      </Grid>
      <Grid size={12}>
        <TextField fullWidth label="Department" value={dischargeData.department || ''} disabled />
      </Grid>
      <Grid size={12}>
        <TextField fullWidth label="Admission Date" value={dischargeData.admissionDate || ''} disabled />
      </Grid>
      <Grid size={12}>
        <TextField
          fullWidth
          label="Discharge Date"
          type="date"
          value={dischargeData.dischargeDate || ''}
          onChange={(e) =>
            setDischargeData((prev) => ({ ...prev, dischargeDate: e.target.value }))
          }
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      {/* Editable fields */}
      <Grid size={12}>
        <TextField
          fullWidth
          label="Presenting Complaints"
          multiline
          rows={3}
          value={dischargeData.presentingComplaints || ''}
          onChange={(e) =>
            setDischargeData((prev) => ({ ...prev, presentingComplaints: e.target.value }))
          }
        />
      </Grid>
      <Grid size={12}>
        <TextField
          fullWidth
          label="Key Findings"
          multiline
          rows={3}
          value={dischargeData.keyFindings || ''}
          onChange={(e) =>
            setDischargeData((prev) => ({ ...prev, keyFindings: e.target.value }))
          }
        />
      </Grid>
      <Grid size={12}>
        <TextField
          fullWidth
          label="Course / Summary of Hospital Stay"
          multiline
          rows={4}
          value={dischargeData.course || ''}
          onChange={(e) =>
            setDischargeData((prev) => ({ ...prev, course: e.target.value }))
          }
        />
      </Grid>
      <TextField
  label="MLC Number"
  value={dischargeData.mlcNumber || ""}
  onChange={(e) => setDischargeData({ ...dischargeData, mlcNumber: e.target.value })}
  fullWidth
  margin="dense"
/>

<TextField
  label="FIR Number"
  value={dischargeData.firNumber || ""}
  onChange={(e) => setDischargeData({ ...dischargeData, firNumber: e.target.value })}
  fullWidth
  margin="dense"
/>

      <Grid size={12}>
  <TextField
    fullWidth
    label="Bed Charges"
    value={dischargeData.bedCharges || 0}
    InputProps={{ readOnly: true }}
  />
</Grid>

{/* Additional Charges */}
{(dischargeData.additionalCharges || []).map((item, index) => (
  <Grid container spacing={1} key={index} sx={{ mt: 1 }}>
    <Grid item xs={6}>
      <TextField
        fullWidth
        label="Item Name"
        value={item.name}
        onChange={(e) => {
          const newCharges = [...dischargeData.additionalCharges];
          newCharges[index].name = e.target.value;
          setDischargeData((prev) => ({ ...prev, additionalCharges: newCharges }));
        }}
      />
    </Grid>
    <Grid item xs={4}>
      <TextField
        fullWidth
        label="Amount"
        type="number"
        value={item.amount}
        onChange={(e) => {
          const newCharges = [...dischargeData.additionalCharges];
          newCharges[index].amount = parseFloat(e.target.value) || 0;
          setDischargeData((prev) => ({
            ...prev,
            additionalCharges: newCharges,
            payment: prev.bedCharges + newCharges.reduce((sum, c) => sum + c.amount, 0)
          }));
        }}
      />
    </Grid>
    <Grid item xs={2}>
      <Button color="error" onClick={() => {
        const newCharges = dischargeData.additionalCharges.filter((_, i) => i !== index);
        setDischargeData((prev) => ({
          ...prev,
          additionalCharges: newCharges,
          payment: prev.bedCharges + newCharges.reduce((sum, c) => sum + c.amount, 0)
        }));
      }}>X</Button>
    </Grid>
  </Grid>
))}

<Grid size={12}>
  <Button
    variant="outlined"
    onClick={() =>
      setDischargeData((prev) => ({
        ...prev,
        additionalCharges: [...(prev.additionalCharges || []), { name: "", amount: 0 }]
      }))
    }
  >
    + Add Charge
  </Button>
</Grid>

{/* Total Payment */}
<Grid size={12}>
  <TextField
    fullWidth
    label="Total Payment"
    type="number"
    value={dischargeData.payment || 0}
    InputProps={{ readOnly: true }}
  />
</Grid>

    </Grid>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setOpenDischargeDialog(false)}>Cancel</Button>
    <Button variant="contained" onClick={handleDischargeSubmit}>Discharge</Button>
  </DialogActions>
</Dialog>

      </Box>
    </Box>

    <Footer />
  </>
);

};

export default IPDAdmissions;
