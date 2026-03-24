import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  IconButton,
  useTheme,
  Paper,
  Button,
} from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";
import axios from "axios";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ToWords } from 'to-words';

import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";

export default function Reports() {
  const [dispensedReports, setDispensedReports] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [summary, setSummary] = useState({
    totalSale: 0,
    totalPrescriptions: 0,
  });
  const [medicinesStock, setMedicinesStock] = useState({
    count: 0,
    totalPurchase: 0,
  });

const [medicineInDetails, setMedicineInDetails] = useState([]);
  const [medicineOutDetails, setMedicineOutDetails] = useState([]);
  const [medicineInTotal, setMedicineInTotal] = useState(0);
  const [medicineOutTotal, setMedicineOutTotal] = useState(0);
const [combinedMedicineData, setCombinedMedicineData] = useState([]);

  const [hospitalProfile, setHospitalProfile] = useState({
    hospitalName: "",
    hospitalAddress: "",
    hospitalPhone: "",
    hospitalEmail: "",
    logo: "",
  });

  const theme = useTheme();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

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

  useEffect(() => {
    if (isOnline) {
      fetchHospitalProfile();
      fetchDispensedReports();
      fetchSummary();
      fetchPrescriptions();
    }
  }, [fromDate, toDate, isOnline]);

  const fetchHospitalProfile = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(
       `${import.meta.env.VITE_API_BASE_URL}/profile/getprofile`,
        {
          headers: { Authorization: `Bearer ${token}` },
           params: { fromDate, toDate },
        }
      );
      if (res.data && res.data.data) {
        setHospitalProfile(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching hospital profile:", error);
    }
  };

  const fetchDispensedReports = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/consultations/prescriptions/dispensed`,
        {
          headers: { Authorization: `Bearer ${token}` },
           params: { fromDate, toDate },
        }
      );
      setDispensedReports(res.data.consultations || []);
    } catch (err) {
      console.error("Error fetching dispensed reports", err);
    }
  };

  const fetchSummary = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get (
       `${import.meta.env.VITE_API_BASE_URL}/consultations/prescriptions/dispensed/summary`,

        {
          headers: { Authorization: `Bearer ${token}` },
          params: { fromDate, toDate },
        }
      );
      setSummary(res.data);
    } catch (error) {
      console.error("Error fetching summary", error);
    }
  };

  const fetchPrescriptions = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(
         `${import.meta.env.VITE_API_BASE_URL}/prescriptions/prescriptions`,
        {
          headers: { Authorization: `Bearer ${token}` },
           params: { fromDate, toDate },
        }
      );
      const prescriptions = res.data.prescriptions || [];
      let totalPurchase = 0;
      prescriptions.forEach((p) => {
        if (p.quantity) {
          totalPurchase += p.quantity;
        }
      });

      setMedicinesStock({
        count: prescriptions.length,
        totalPurchase,
      });
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
    }
  };

  // ✅ Fetch Medicine In (Stock In)
  useEffect(() => {
  const token = localStorage.getItem("token");
  // Fetch Medicine In details
  axios.get(`${import.meta.env.VITE_API_BASE_URL}/prescriptions/prescriptions`, {
    headers: { Authorization: `Bearer ${token}` },
     params: { fromDate, toDate },
  })
    .then((res) => {
      const prescriptions = res.data.prescriptions || [];

      setMedicineInDetails(prescriptions); // store detailed list
 
      const totalIn = prescriptions.reduce((sum, p) => {
        return sum + (p.quantity || 0);
      }, 0);
      setMedicineInTotal(totalIn);
    })
    
    .catch((err) => console.error("Error fetching Medicine In", err));

  // Fetch Medicine Out details
  axios.get(`${import.meta.env.VITE_API_BASE_URL}/consultations/prescriptions/dispensed`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { fromDate, toDate },
    
  })
    .then((res) => {
      const consultations = res.data.consultations || [];
      // Flatten all dispensed medicines with date info
      let medicinesOut = [];
      let totalOut = 0;
      consultations.forEach((consultation) => {
        consultation.prescription?.forEach((med) => {
          totalOut += med.quantity || 0;
          medicinesOut.push({
            tabletName: med.tabletName,
            quantity: med.quantity,
            consultationDate: consultation.consultationDate,
            patientName: consultation.patientId?.name || "",
            doctorName: `${consultation.doctorId?.firstName || ""} ${consultation.doctorId?.lastName || ""}`,
          });
        });
      });

      setMedicineOutDetails(medicinesOut); // store detailed list
      setMedicineOutTotal(totalOut);
    })
    .catch((err) => console.error("Error fetching Medicine Out", err));
}, [fromDate, toDate]);

useEffect(() => {
  // Create a map to combine by date and medicine name
  const combinedMap = new Map();

  // Helper to format date as YYYY-MM-DD for consistent keys
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toISOString().split("T")[0]; // "2025-03-02"
  };

  // Add Medicine In
  medicineInDetails.forEach((item) => {
    const key = `${formatDate(item.stockDate)}|${item.tabletName}`;
    if (!combinedMap.has(key)) {
      combinedMap.set(key, {
        date: item.stockDate,
        medicine: item.tabletName,
        medicineIn: 0,
        medicineOut: 0,
      });
    }
    combinedMap.get(key).medicineIn += item.quantity || 0;
  });
 // Add Medicine Out
  medicineOutDetails.forEach((item) => {
    const key = `${formatDate(item.consultationDate)}|${item.tabletName}`;
    if (!combinedMap.has(key)) {
      combinedMap.set(key, {
        date: item.consultationDate,
        medicine: item.tabletName,
        medicineIn: 0,
        medicineOut: 0,
      });
    }
    combinedMap.get(key).medicineOut += item.quantity || 0;
  });

  // Convert map to array and sort by date ascending
  const combinedArray = Array.from(combinedMap.values()).sort((a, b) =>
    new Date(a.date) - new Date(b.date)
  );

  setCombinedMedicineData(combinedArray);
}, [medicineInDetails, medicineOutDetails]);

  const filteredDispensed = dispensedReports.filter((row) => {
  const lowerSearch = search.toLowerCase();

  const matchesPatient = row.patientId?.name?.toLowerCase().includes(lowerSearch);
  const matchesDoctor = `${row.doctorId?.firstName || ""} ${row.doctorId?.lastName || ""}`.toLowerCase().includes(lowerSearch);
  const withinDate =
    (!fromDate || new Date(row.consultationDate) >= new Date(fromDate)) &&
    (!toDate || new Date(row.consultationDate) <= new Date(toDate));

  return (matchesPatient || matchesDoctor ) && withinDate;
});


  const totalSale = dispensedReports.reduce((acc, report) => {
    if (report.prescription) {
      const reportTotal = report.prescription.reduce(
        (sum, item) => sum + (parseFloat(item.amount) || 0),
        0
      );
      return acc + reportTotal;
    }
    return acc;
  }, 0);

const getBase64Image = (url, callback) => {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const dataURL = canvas.toDataURL("image/png");
    callback(dataURL);
  };
  img.onerror = () => {
    console.error("Logo image could not be loaded.");
    callback(null);
  };
};

const addHospitalHeader = (doc, callback) => {
  const marginLeft = 14;
  const pageWidth = doc.internal.pageSize.getWidth();
  const boxTop = 10;
  const boxHeight = 35;
  const boxWidth = pageWidth - marginLeft * 2;

  doc.setFillColor(245, 245, 245);
  doc.rect(marginLeft, boxTop, boxWidth, boxHeight, "F");

  const logoUrl = hospitalProfile.logo
    ? `http://localhost:5000/uploads/hospitallogo/${hospitalProfile.logo}`
    : window.location.origin + "/hospilogo.jpg";

  getBase64Image(logoUrl, (base64) => {
    if (base64) {
      doc.addImage(base64, "JPG", marginLeft + 2, boxTop + 2, 30, 30);
    }

    let textX = marginLeft + 36;
    let y = boxTop + 8;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(hospitalProfile.hospitalName || "Hospital", textX, y);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    y += 6;
    doc.text(hospitalProfile.hospitalAddress || "", textX, y);
    y += 5;
    doc.text(`Phone: ${hospitalProfile.hospitalPhone || ""}`, textX, y);
    y += 5;
    doc.text(`Email: ${hospitalProfile.hospitalEmail || ""}`, textX, y);

    y += 20; // Add space below logo
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Report", marginLeft, y);

    y += 10;

    
    callback(y); // Pass clean Y for next content
  });
};


const handleDownloadAllPdf = () => {
  try {
    const doc = new jsPDF();

    const todayObj = new Date();
const today = `${String(todayObj.getDate()).padStart(2, "0")}-${String(todayObj.getMonth() + 1).padStart(2, "0")}-${todayObj.getFullYear()}`; // "DD-MM-YYYY"


    addHospitalHeader(doc, (startY) => {
      const summaryData = [
        ["Report Date", today],
        ["Total Sale",`₹${totalSale.toFixed(2)}`],
        ["Total Purchase (Qty)", medicinesStock.totalPurchase],
        ["Total Medicines", medicinesStock.count],
        ["Total Prescriptions", summary.totalPrescriptions],
        ["Medicine In Qty", medicineInTotal],
        ["Medicine Out Qty", medicineOutTotal],
      ];

      let y = startY;

      // Summary Section (normal font)
      doc.setFont("Courier-Bold", "normal");
      summaryData.forEach(([label, value]) => {
        doc.text(`${label}: ${value}`, 14, y);
        y += 6;
      });

      y += 10;

      // Section Title: Combined Medicine In/Out Details
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("Combined Medicine In/Out Details", 14, y);
      y += 8;

      const combinedMedicineColumns = ["Medicine", "Date", "Medicine In Qty", "Medicine Out Qty"];
      const combinedMedicineRows = combinedMedicineData.length
        ? combinedMedicineData.map(item => [
            item.medicine || "N/A",
            item.date ? new Date(item.date).toLocaleDateString() : "-",
            item.medicineIn,
            item.medicineOut,
          ])
        : [["No combined medicine data available", "", "", ""]];

      autoTable(doc, {
        startY: y,
        head: [combinedMedicineColumns],
        body: combinedMedicineRows,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [181, 23, 155] },
      });

      y = doc.lastAutoTable.finalY + 10;

      // Section Title: Medicine In Details (Stock In)
      doc.setFont("helvetica", "bold");
      doc.text("Medicine In Details (Stock In)", 14, y);
      y += 8;

      const medicineInColumns = ["Medicine", "Quantity", "Stock In Date"];
      const medicineInRows = medicineInDetails.length
        ? medicineInDetails.map(item => [
            item.tabletName || "N/A",
            item.quantity || 0,
            item.stockDate ? new Date(item.stockDate).toLocaleDateString() : "N/A",
          ])
        : [["No stock in data available", "", ""]];

      autoTable(doc, {
        startY: y,
        head: [medicineInColumns],
        body: medicineInRows,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [76, 175, 80] },
      });

      y = doc.lastAutoTable.finalY + 10;

      // Section Title: Medicine Out Details (Stock Out)
      doc.setFont("helvetica", "bold");
      doc.text("Medicine Out Details (Stock Out)", 14, y);
      y += 8;

      const medicineOutColumns = ["Medicine Name", "Quantity", "Consultation Date", "Patient", "Doctor"];
      const medicineOutRows = medicineOutDetails.length
        ? medicineOutDetails.map(item => [
            item.tabletName || "N/A",
            item.quantity || 0,
            item.consultationDate ? new Date(item.consultationDate).toLocaleDateString() : "-",
            item.patientName || "N/A",
            item.doctorName || "N/A",
          ])
        : [["No stock out data available", "", "", "", ""]];

      autoTable(doc, {
        startY: y,
        head: [medicineOutColumns],
        body: medicineOutRows,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [244, 67, 54] },
      });

      // ✅ Save PDF with today's date in the filename
      doc.save(`${today}_report.pdf`);
    });
  } catch (error) {
    Swal.fire({
      icon: "error",
      title: "Download Failed",
      text: "Could not generate the PDF.",
    });
  }
};





const toWords = new ToWords({
  localeCode: 'en-IN',
  converterOptions: {
    currency: true,
    ignoreDecimal: false,
    ignoreZeroCurrency: false,
    doNotAddOnly: false,  // ensures "Only" appears
    currencyOptions: {
      name: 'Rupee',
      plural: 'Rupees',
      symbol: '₹',
      fractionalUnit: { name: 'Paisa', plural: 'Paise', symbol: '' },
    },
  },
});

const handleDownloadSinglePdf = (row) => {
  try {
    const doc = new jsPDF();

    addHospitalHeader(doc, (startY) => {
      let y = startY;

      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Medicine Bill', 105, y, { align: 'center' });

      y += 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');

      doc.text(`Patient Name: ${row.patientId?.name || ''}`, 14, y);
      y += 6;
      doc.text(
        `Doctor: Dr. ${row.doctorId?.firstName || ''} ${row.doctorId?.lastName || ''}`,
        14,
        y
      );
      y += 6;

      doc.text(
        `Date: ${new Date(row.consultationDate).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })}`,
        14,
        y
      );

      y += 10;

      if (row.prescription && Array.isArray(row.prescription)) {
        const medColumns = ['Medicine', 'Qty', 'Unit Price', 'Amount'];
        const medRows = row.prescription.map((med) => {
          const qty = parseFloat(med.quantity || 0);
          const unitPrice = parseFloat(med.salePrice || med.amount || 0);
          const amt = qty * unitPrice;
          return [
            med.tabletName || '',
            qty,
            `₹${unitPrice.toFixed(2)}`,
            `₹${amt.toFixed(2)}`,
          ];
        });

        autoTable(doc, {
          startY: y,
          head: [medColumns],
          body: medRows,
          styles: { fontSize: 10 },
          headStyles: { fillColor: [63, 81, 181] },
          theme: 'grid',
        });

        const total = row.prescription.reduce((sum, med) => {
          const qty = parseFloat(med.quantity || 0);
          const price = parseFloat(med.salePrice || med.amount || 0);
          return sum + qty * price;
        }, 0);

        const finalY = doc.lastAutoTable.finalY + 10;

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Total Amount: ₹${total.toFixed(2)}`, 14, finalY);

        // Convert amount to words with currency formatting
        const words = toWords.convert(total, { currency: true });
        const formattedWords = words.charAt(0).toUpperCase() + words.slice(1);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(`Amount in Words: ${formattedWords}`, 14, finalY + 7);
      }

      doc.save(`bill_${row.patientId?.name || 'patient'}.pdf`);
    });
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Download Failed',
      text: 'Could not generate the medicine bill PDF.',
    });
  }
};




  return (
    <>
      <Header />
      <Sidebar />
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 10 } }}>
          <Typography variant="h5" mb={2}>
            Reports
          </Typography>

          {/* Filters */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="From"
                InputLabelProps={{ shrink: true }}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="To"
                InputLabelProps={{ shrink: true }}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </Grid>
           <Grid item xs={12} sm={6} md={6} lg={6}>
  <TextField
    fullWidth
    size="small"
    placeholder="Search by patient/doctor"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    sx={{
      minWidth: { xs: "100%", sm: "300px", md: "400px", lg: "600px" },
    }}
  />
</Grid>
            <Grid item xs={12} sm={6} md={2}>
              <Button
                fullWidth
                variant="contained"
                color="success"
                startIcon={<DownloadIcon />}
                onClick={handleDownloadAllPdf}
                sx={{ whiteSpace: "nowrap" }}
              >
                Download PDF
              </Button>
            </Grid>
          </Grid>

          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {[
  {
    label: "Total Sale",
    value: `₹${totalSale.toFixed(2)}`,
    color: "#e3f2fd",
    icon: "💰",
  },
  {
    label: "Total Purchase (Quantity)",
    value: medicinesStock.totalPurchase,
    color: "#fce4ec",
    icon: "📦",
  },
  {
    label: "Total Medicines",
    value: medicinesStock.count,
    color: "#f1f8e9",
    icon: "💊",
  },
  {
    label: "Total Prescriptions",
    value: summary.totalPrescriptions,
    color: "#fff3e0",
    icon: "📄",
  },
  {
    label: "Medicine In (Quantity)",
    value: medicineInTotal,
    color: "#e8f5e9",
    icon: "⬇️",
  },
  {
    label: "Medicine Out (Quantity)",
    value: medicineOutTotal,
    color: "#ffebee",
    icon: "⬆️",
  },
]
.map((item, idx) => (
              <Grid key={idx} item xs={12} sm={6} md={3}>
                <Paper
                  elevation={3}
                  sx={{
                    p: 2,
                    textAlign: "center",
                    backgroundColor: item.color,
                    borderRadius: 3,
                  }}
                >
                  <Typography variant="h4" component="div" gutterBottom>
                    {item.icon}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                    {item.value}
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary">
                    {item.label}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

{/* combined in out medicine */}
<Typography variant="h6" mt={4} mb={1}>
  Combined Medicine In/Out Details
</Typography>
<TableContainer
  component={Paper}
  sx={{
    maxHeight: 400,
    width: "100%",
    overflowX: "auto",
    border: "1px solid #edededff",
    borderRadius: 1,
    mb: 4,
  }}
>
  <Table stickyHeader size="small">
    <TableHead>
      <TableRow sx={{ backgroundColor: "#d27619ff" }}>
        {["Medicine","Date",  "Medicine In Qty", "Medicine Out Qty"].map(
          (col) => (
            <TableCell
              key={col}
              sx={{
                fontWeight: "bold",
                color: "white",
                backgroundColor: "#b5179bff",
                textAlign: "left",
              }}
            >
              {col}
            </TableCell>
          )
        )}
      </TableRow>
    </TableHead>
    <TableBody>
      {combinedMedicineData.length === 0 ? (
        <TableRow>
          <TableCell colSpan={4} align="center">
            No combined medicine data available
          </TableCell>
        </TableRow>
      ) : (
        combinedMedicineData.map((item, idx) => (
          <TableRow key={idx} hover>
            
            <TableCell>{item.medicine || "N/A"}</TableCell>
           <TableCell>
  {item.date
    ? new Date(item.date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "-"}
</TableCell>

            <TableCell>{item.medicineIn}</TableCell>
            <TableCell>{item.medicineOut}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
</TableContainer>

{/* Medicine In Details Table */}
<Typography variant="h6" mt={4} mb={1}>
  Medicine In Details (Stock In)
</Typography>
<TableContainer
  component={Paper}
  sx={{
    maxHeight: 400,
    width: "100%",
    overflowX: "auto",
    border: "1px solid #bc0c0cffff",
    borderRadius: 1,
    backgroundColor: "white", // added background to avoid header bleeding
  }}
>
  <Table stickyHeader size="small">
    <TableHead>
      <TableRow
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <TableCell
          sx={{
            fontWeight: "bold",
            color: "white",
            backgroundColor: "#4caf50", // Green background
          }}
        >
          Medicine
        </TableCell>
         <TableCell
          sx={{
            fontWeight: "bold",
            color: "white",
            backgroundColor: "#4caf50",
          }}
        >
          Stock In Date
        </TableCell>
        <TableCell
          sx={{
            fontWeight: "bold",
            color: "white",
            backgroundColor: "#4caf50",
          }}
        >
          Quantity
        </TableCell>
       
      </TableRow>
    </TableHead>
    <TableBody>
      {medicineInDetails.length === 0 ? (
        <TableRow>
          <TableCell colSpan={3} align="center">
            No stock in data available
          </TableCell>
        </TableRow>
      ) : (
        medicineInDetails.map((item) => (
          <TableRow key={item._id} hover>
            <TableCell>{item.tabletName || "N/A"}</TableCell>
           <TableCell>
  {item.stockDate
    ? new Date(item.stockDate).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "N/A"}
</TableCell>
            <TableCell>{item.quantity || 0}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
</TableContainer>


{/* Medicine Out Details Table */}
<Typography variant="h6" mt={4} mb={1}>
  Medicine Out Details (Stock Out)
</Typography>
<TableContainer
  component={Paper}
  sx={{
    maxHeight: 300,
    width: "100%",
    overflowX: "auto",
    border: "1px solid #e0e0e0",
    borderRadius: 1,
    mb: 4,
  }}
>
  <Table stickyHeader size="small">
    <TableHead>
      <TableRow sx={{ backgroundColor: "#f44336" }}>
        {["Medicine Name", "Consultation Date","Quantity",  "Patient", "Doctor"].map(
          (col) => (
            <TableCell
              key={col}
              sx={{
                fontWeight: "bold",
                color: "white",
                backgroundColor: "#f44336",
                textAlign: "left",
              }}
            >
              {col}
            </TableCell>
          )
        )}
      </TableRow>
    </TableHead>
    <TableBody>
      {medicineOutDetails.length === 0 ? (
        <TableRow>
          <TableCell colSpan={5} align="center">
            No stock out data available
          </TableCell>
        </TableRow>
      ) : (
        medicineOutDetails.map((item, idx) => (
          <TableRow key={idx} hover>
            <TableCell>{item.tabletName}</TableCell>
            <TableCell>
  {item.consultationDate
    ? new Date(item.consultationDate).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "-"}
</TableCell>
            <TableCell>{item.quantity}</TableCell>
            <TableCell>{item.patientName}</TableCell>
            <TableCell>{item.doctorName}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
</TableContainer>

          {/* Table */}
          <Typography variant="h6" mt={4} mb={1}>
  Patient report
</Typography>

<TableContainer
  component={Paper}
  sx={{
    maxHeight: 440,
    width: "100%",
    overflowX: "auto",
    border: "1px solid #e0e0e0",
    borderRadius: 1,
  }}
>
  <Table stickyHeader size="small"> {/* Compact row height */}
    <TableHead>
      <TableRow>
        {["Patient", "Doctor", "Date", "Report"].map((col) => (
          <TableCell
            key={col}
            sx={{
              fontWeight: "bold",
              color: "white",
              backgroundColor: "#2196f3",
              textAlign: col === "Report" ? "center" : "left",
              padding: "6px 8px",
              fontSize: "15px",
            }}
          >
            {col}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>

    <TableBody>
      {filteredDispensed.length === 0 ? (
        <TableRow>
          <TableCell
            colSpan={4}
            align="center"
            sx={{ padding: "6px 8px", fontSize: "16px" }}
          >
            No data available
          </TableCell>
        </TableRow>
      ) : (
        filteredDispensed.map((row) => (
          <TableRow key={row._id} hover sx={{ height: "auto" }}>
            <TableCell sx={{ padding: "6px 8px", fontSize: "14px" }}>
              {row.patientId?.name}
            </TableCell>
            <TableCell sx={{ padding: "6px 8px", fontSize: "14px" }}>
              {row.doctorId?.firstName} {row.doctorId?.lastName}
            </TableCell>
            <TableCell sx={{ padding: "6px 8px", fontSize: "14px" }}>
  {row.consultationDate
    ? new Date(row.consultationDate).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "-"}
</TableCell>
            <TableCell align="center" sx={{ padding: "6px 8px" }}>
              <IconButton
                color="primary"
                onClick={() => handleDownloadSinglePdf(row)}
                size="small" // smaller button
              >
                <PictureAsPdfIcon fontSize="small" />
              </IconButton>
            </TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
</TableContainer>

        </Box>
      </Box>
      <Footer />
    </>
  );
}
