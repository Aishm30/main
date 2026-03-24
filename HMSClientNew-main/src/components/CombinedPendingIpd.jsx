import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Divider,
  TextField,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  IconButton,
  Button,
  Tabs,
  Tab,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";

// Tabs switching panel
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ mt: 2 }}>{children}</Box>}
    </div>
  );
}

export default function CombinedPendingIpd() {
  const [tabValue, setTabValue] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userRole = useSelector((state) => state.auth.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");

  // Pending Medicines
  const [pendingList, setPendingList] = useState([]);

  // IPD Pending
  const [followUps, setFollowUps] = useState([]);
  const [hospitalProfile, setHospitalProfile] = useState(null);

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

  // Token validation
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("token");
      const sessionId = localStorage.getItem("sessionId");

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
              "x-session-id": sessionId,
            },
          }
        );

        setIsTokenValid(response.status === 200 && response.data.valid);
      } catch {
        setIsTokenValid(false);
      }
    };
    verifySession();
  }, []);

  useEffect(() => {
    const autoLogout = async () => {
      const sessionId = localStorage.getItem("sessionId");
      if (sessionId) {
        try {
          await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/logout`, {
            sessionId,
            status: "terminated",
          });
        } catch {}
      }
      dispatch(logout());
      Swal.fire({
        icon: "warning",
        title: "Unauthorized Access",
        text: "You are not authorized. Please log in again.",
        confirmButtonText: "Go to Login",
        confirmButtonColor: "#3085d6",
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then(() => navigate("/"));
    };

    if (isTokenValid === false || !isAuthenticated || !userRole) {
      autoLogout();
    }
  }, [isTokenValid, isAuthenticated, userRole, dispatch, navigate]);

  // Fetch Pending Medicines
  useEffect(() => {
    const fetchPending = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/prescriptions/pending`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPendingList(res.data || []);
      } catch {}
    };
    fetchPending();
  }, []);

  // Fetch IPD Pending
  useEffect(() => {
    const fetchIpdPending = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/ipd/prescriptions/pending`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFollowUps(res.data.followUps || []);
      } catch {}
    };
    fetchIpdPending();
  }, []);

  // Fetch hospital profile
  useEffect(() => {
    const fetchHospitalProfile = async () => {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/profile/getprofile`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setHospitalProfile(res.data?.data || {});
    };
    fetchHospitalProfile();
  }, []);

  const calculateQty = (prescription) => {
    return prescription.map((p) => {
      const totalPerDay =
        (parseInt(p.dosage?.morning || 0) || 0) +
        (parseInt(p.dosage?.afternoon || 0) || 0) +
        (parseInt(p.dosage?.evening || 0) || 0);
      return {
        ...p,
        quantity: totalPerDay * (parseInt(p.days) || 0),
        amount: p.amount || 0,
      };
    });
  };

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

  const generateBillAndMarkGiven = async (followUp) => {
    try {
      const token = localStorage.getItem("token");
      const calculatedPrescriptions = calculateQty(followUp.prescription);
      const totalAmount = calculatedPrescriptions.reduce(
        (sum, p) => sum + (p.amount || 0) * (p.quantity || 0),
        0
      );

      const logoPath = hospitalProfile?.logo
        ? `${import.meta.env.VITE_API_BASE_URL}/uploads/hospitallogo/${hospitalProfile.logo}`
        : `${import.meta.env.VITE_API_BASE_URL}/uploads/hospitallogo/hospilogi.jpg`;

      const base64Logo = await getBase64Image(logoPath);
      const doc = new jsPDF();
      if (base64Logo) doc.addImage(base64Logo, "PNG", 14, 10, 30, 30);
      doc.setFont("helvetica", "bold").setFontSize(18);
      doc.text(hospitalProfile?.hospitalName || "Hospital", 105, 20, {
        align: "center",
      });
      doc.setFontSize(14).setFont("helvetica", "bold");
      doc.text("IPD Medicine Bill", 105, 45, { align: "center" });

      const tableRows = calculatedPrescriptions.map((p, i) => [
        i + 1,
        p.tabletName || "",
        `${p.dosage?.morning || 0} - ${p.dosage?.afternoon || 0} - ${
          p.dosage?.evening || 0
        }`,
        p.days || 1,
        p.quantity || 0,
        `₹${(p.amount || 0) * (p.quantity || 0)}`,
      ]);

      autoTable(doc, {
        startY: 75,
        head: [["#", "Medicine", "Dosage (M-A-E)", "Days", "Qty", "Amount"]],
        body: tableRows,
        theme: "grid",
      });

      doc.save(
        `IPD_Bill_${followUp.admissionId?.patientId?.name || "patient"}.pdf`
      );

      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/ipd/markAsGiven/${followUp._id}`,
        { prescription: calculatedPrescriptions },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Swal.fire("Success", "Bill generated", "success");
      setFollowUps((prev) => prev.filter((f) => f._id !== followUp._id));
    } catch (err) {
      Swal.fire("Error", "Failed to generate bill", "error");
    }
  };

  // ✅ FILTERS
  const filteredPendingList = pendingList.filter(
    (item) =>
      item.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.doctorId?.firstName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      item.doctorId?.lastName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const filteredIpdList = followUps.filter(
    (fu) =>
      fu.admissionId?.patientId?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      fu.admissionId?.doctorId?.firstName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      fu.admissionId?.doctorId?.lastName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  if (!isOnline) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <Typography variant="h5" color="error">
          🚫 Offline - Please check your internet connection.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Sidebar />
      <Header />
      <Box sx={{ p: 3, mt: 8 }}>
       <Tabs
  value={tabValue}
  onChange={(e, v) => setTabValue(v)}
  centered
  sx={{
    "& .MuiTab-root": {
      fontSize: "1.2rem",
      fontWeight: "bold",
      minHeight: 60,
      padding: "12px 24px",
      textTransform: "none", // Keep sentence case
    },
    "& .MuiTabs-indicator": {
      height: 4,
      backgroundColor: "#1976d2",
    },
  }}
>
  <Tab label="Medicines (Consultancy)" />
  <Tab label="Medicines (IPD prescriptions)" />
</Tabs>



        {/* Tab 1 */}
        <TabPanel value={tabValue} index={0}>
          <TextField
            label="Search by Patient or Doctor"
            variant="outlined"
            fullWidth
            sx={{ mb: 2 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <TableContainer component={Paper}>
            <Table size="small" sx={{ border: "1px solid #ddd" }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#1976d2" }}>
                  <TableCell sx={{ color: "white" }}>Patient</TableCell>
                  <TableCell sx={{ color: "white" }}>Doctor</TableCell>
                  <TableCell sx={{ color: "white" }}>Medicine</TableCell>
                  <TableCell sx={{ color: "white" }}>M-A-E</TableCell>
                  <TableCell sx={{ color: "white" }}>Qty</TableCell>
                  <TableCell sx={{ color: "white" }}>Remove</TableCell>
                  <TableCell sx={{ color: "white" }}>Amount</TableCell>
                  <TableCell sx={{ color: "white" }}>Total</TableCell>
                  <TableCell sx={{ color: "white" }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredPendingList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center">
                      No pending medicines.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPendingList.map((item, index) =>
                    item.prescription.map((tab, tabIndex) => {
                      const total = item.prescription.reduce(
                        (acc, p) => acc + (parseFloat(p.amount) || 0),
                        0
                      );
                      return (
                        <TableRow key={`${item._id}-${tabIndex}`}>
                          {tabIndex === 0 && (
                            <>
                              <TableCell rowSpan={item.prescription.length}>
                                {item.patientId?.name}
                              </TableCell>
                              <TableCell rowSpan={item.prescription.length}>
                                {item.doctorId?.firstName}{" "}
                                {item.doctorId?.lastName}
                              </TableCell>
                            </>
                          )}
                          <TableCell>{tab.tabletName}</TableCell>
                          <TableCell>
                            {`${tab.dosage?.morning || 0} - ${
                              tab.dosage?.afternoon || 0
                            } - ${tab.dosage?.evening || 0}`}
                          </TableCell>
                          <TableCell>{tab.quantity}</TableCell>
                          <TableCell>
                            <IconButton color="error">
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                          <TableCell>{tab.amount || 0}</TableCell>
                          {tabIndex === 0 && (
                            <TableCell
                              rowSpan={item.prescription.length}
                              align="center"
                            >
                              <strong>₹{total}</strong>
                            </TableCell>
                          )}
                          {tabIndex === 0 && (
                            <TableCell
                              rowSpan={item.prescription.length}
                              align="center"
                            >
                              <Button variant="contained" color="success">
                                BILL
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })
                  )
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 2 */}
        <TabPanel value={tabValue} index={1}>
          <TextField
            label="Search by Patient or Doctor"
            variant="outlined"
            fullWidth
            sx={{ mb: 2 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <TableContainer component={Paper}>
            <Table size="small" sx={{ border: "1px solid #ddd" }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#1976d2" }}>
                  <TableCell sx={{ color: "white" }}>Patient</TableCell>
                  <TableCell sx={{ color: "white" }}>Doctor</TableCell>
                  <TableCell sx={{ color: "white" }}>Ward/Room/Bed</TableCell>
                  <TableCell sx={{ color: "white" }}>Medicine</TableCell>
                  <TableCell sx={{ color: "white" }}>M-A-E</TableCell>
                  <TableCell sx={{ color: "white" }}>Qty</TableCell>
                  <TableCell sx={{ color: "white" }}>Remove</TableCell>
                  <TableCell sx={{ color: "white" }}>Amount</TableCell>
                  <TableCell sx={{ color: "white" }}>Total</TableCell>
                  <TableCell sx={{ color: "white" }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredIpdList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      No pending prescriptions.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredIpdList.map((fu, fuIndex) => {
                    const updatedPrescriptions = calculateQty(fu.prescription);
                    const total = updatedPrescriptions.reduce(
                      (acc, p) =>
                        acc + (parseFloat(p.amount) || 0) * (p.quantity || 0),
                      0
                    );

                    return updatedPrescriptions.map((tab, tabIndex) => (
                      <TableRow key={`${fu._id}-${tabIndex}`}>
                        {tabIndex === 0 && (
                          <>
                            <TableCell rowSpan={updatedPrescriptions.length}>
                              {fu.admissionId?.patientId?.name}
                            </TableCell>
                            <TableCell rowSpan={updatedPrescriptions.length}>
                              {fu.admissionId?.doctorId?.firstName}{" "}
                              {fu.admissionId?.doctorId?.lastName}
                            </TableCell>
                            <TableCell rowSpan={updatedPrescriptions.length}>
                              {fu.admissionId?.ward?.name} /{" "}
                              {fu.admissionId?.room?.roomNumber} /{" "}
                              {fu.admissionId?.bed?.bedNumber}
                            </TableCell>
                          </>
                        )}
                        <TableCell>{tab.tabletName}</TableCell>
                        <TableCell>
                          {`${tab.dosage?.morning || 0} - ${
                            tab.dosage?.afternoon || 0
                          } - ${tab.dosage?.evening || 0}`}
                        </TableCell>
                        <TableCell>{tab.quantity}</TableCell>
                        <TableCell>
                          <IconButton color="error">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                        <TableCell>{tab.amount || 0}</TableCell>
                        {tabIndex === 0 && (
                          <TableCell
                            rowSpan={updatedPrescriptions.length}
                            align="center"
                          >
                            <strong>₹{total}</strong>
                          </TableCell>
                        )}
                        {tabIndex === 0 && (
                          <TableCell
                            rowSpan={updatedPrescriptions.length}
                            align="center"
                          >
                            <Button
                              variant="contained"
                              color="success"
                              onClick={() => generateBillAndMarkGiven(fu)}
                            >
                              BILL
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ));
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Box>
      <Footer />
    </>
  );
}
