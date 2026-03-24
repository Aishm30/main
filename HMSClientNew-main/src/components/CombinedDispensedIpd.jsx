// src/pages/CombinedDispensed.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Button,
  Tabs,
  Tab,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

// -------------------- MAIN COMPONENT --------------------
export default function CombinedDispensedIpd() {
  const [tabValue, setTabValue] = useState(0);

  // ===== States for Dispensed Medicines =====
  const [dispensed, setDispensed] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // ===== States for Dispensed IPD =====
  const [followUps, setFollowUps] = useState([]);
  const [ipdSearchTerm, setIpdSearchTerm] = useState("");
  const [ipdFromDate, setIpdFromDate] = useState("");
  const [ipdToDate, setIpdToDate] = useState("");
  const [loadingIpd, setLoadingIpd] = useState(true);

  // ===== Auth & Responsive =====
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userRole = useSelector((state) => state.auth.role);
  const role = userRole ? userRole.toLowerCase() : null;
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ===== Network Status Detection =====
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

  // ===== Token Verification =====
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

        if (response.status === 200 && response.data.valid) {
          setIsTokenValid(true);
        } else {
          setIsTokenValid(false);
        }
      } catch (error) {
        console.log("Session verify failed:", error);
        setIsTokenValid(false);
      }
    };

    verifySession();
  }, []);

  // ===== Auto Logout if Unauthorized =====
  useEffect(() => {
    const autoLogout = async () => {
      const sessionId = localStorage.getItem("sessionId");

      if (sessionId) {
        try {
          await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/logout`, {
            sessionId,
            status: "terminated",
          });
          console.log("✅ Session terminated in DB.");
        } catch (error) {
          console.error(" Auto logout failed:", error);
        }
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
      }).then(() => {
        navigate("/");
      });
    };

    if (isTokenValid === false || !isAuthenticated || !userRole) {
      autoLogout();
    }
  }, [isTokenValid, isAuthenticated, role, navigate]);

  // ===== API Calls =====
  const fetchDispensed = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/consultations/prescriptions/dispensed`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.code === 200) {
        setDispensed(res.data.consultations);
      }
    } catch (err) {
      console.error("Failed to fetch dispensed medicines", err);
    }
  };

  const fetchIpdDispensed = async () => {
    try {
      const token = localStorage.getItem("token");
      const params = {};
      if (ipdFromDate) params.fromDate = ipdFromDate;
      if (ipdToDate) params.toDate = ipdToDate;

      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/ipd/ipd/prescriptions/dispensed`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params,
        }
      );
      if (res.data.code === 200) {
        setFollowUps(res.data.followUps || []);
      } else {
        setFollowUps([]);
      }
    } catch (err) {
      console.error("Error fetching dispensed IPD prescriptions:", err);
    } finally {
      setLoadingIpd(false);
    }
  };

  useEffect(() => {
    fetchDispensed();
    fetchIpdDispensed();
  }, []);

  // ===== Filtering =====
  const filteredDispensed = dispensed.filter((c) => {
    const patient = c.patientId?.name?.toLowerCase() || "";
    const doctor = `${c.doctorId?.firstName || ""} ${c.doctorId?.lastName || ""}`.toLowerCase();
    const searchMatch =
      patient.includes(searchTerm.toLowerCase()) ||
      doctor.includes(searchTerm.toLowerCase());

    const createdDate = new Date(c.createdAt);
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;

    let dateMatch = true;
    if (from && createdDate < from) dateMatch = false;
    if (to && createdDate > to) dateMatch = false;

    return searchMatch && dateMatch;
  });

  const filteredIpd = followUps.filter((f) => {
    const patientName = f.admissionId?.patientId?.name?.toLowerCase() || "";
    const doctorName = `${f.admissionId?.doctorId?.firstName || ""} ${f.admissionId?.doctorId?.lastName || ""}`.toLowerCase();
    return (
      patientName.includes(ipdSearchTerm.toLowerCase()) ||
      doctorName.includes(ipdSearchTerm.toLowerCase())
    );
  });

  // ===== IPD Qty Calculation =====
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

  return (
    <>
      <Sidebar />
      <Header />
      <Box sx={{ p: 3, mt: 8 }}>
        {/* Tabs */}
        <Tabs
          value={tabValue}
          onChange={(e, v) => setTabValue(v)}
          centered
          sx={{
            "& .MuiTab-root": {
              fontSize: "1.1rem",
              fontWeight: "bold",
              minHeight: 60,
              padding: "12px 24px",
              textTransform: "none",
            },
            "& .MuiTabs-indicator": {
              height: 4,
              backgroundColor: "#1976d2",
            },
          }}
        >
          <Tab label="Dispensed medicines" />
          <Tab label="Dispensed IPD prescriptions" />
        </Tabs>

        <Divider sx={{ mb: 2 }} />

        {/* Tab Panels */}
        {tabValue === 0 && (
          <Box>
            {/* Filters */}
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
              <TextField
                label="From Date"
                type="date"
                size="small"
                InputLabelProps={{ shrink: true }}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
              <TextField
                label="To Date"
                type="date"
                size="small"
                InputLabelProps={{ shrink: true }}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
              <TextField
                label="Search"
                placeholder="Search Patient or Doctor"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ flex: 1, minWidth: "200px" }}
              />
              <Button variant="contained" onClick={fetchDispensed}>
                Apply
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  setSearchTerm("");
                  fetchDispensed();
                }}
              >
                Clear
              </Button>
            </Box>

            {/* Table */}
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "white" }}>Patient</TableCell>
                    <TableCell sx={{ color: "white" }}>Doctor</TableCell>
                    <TableCell sx={{ color: "white" }}>Medicine</TableCell>
                    <TableCell sx={{ color: "white" }}>M-A-E</TableCell>
                    <TableCell sx={{ color: "white" }}>Amount</TableCell>
                    <TableCell sx={{ color: "white" }}>Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredDispensed.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No dispensed medicines.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDispensed.map((c) => {
                      const total = c.prescription.reduce(
                        (acc, p) => acc + (parseFloat(p.amount) || 0),
                        0
                      );
                      return (
                        <React.Fragment key={c._id}>
                          {c.prescription.map((p, idx) => (
                            <TableRow key={`${c._id}-${idx}`}>
                              {idx === 0 && (
                                <>
                                  <TableCell rowSpan={c.prescription.length}>
                                    {c.patientId?.name}
                                  </TableCell>
                                  <TableCell rowSpan={c.prescription.length}>
                                    {c.doctorId?.firstName} {c.doctorId?.lastName}
                                  </TableCell>
                                </>
                              )}
                              <TableCell>{p.tabletName}</TableCell>
                              <TableCell>
                                {`${p.dosage?.morning || 0}-${p.dosage?.afternoon || 0}-${p.dosage?.evening || 0}`}
                              </TableCell>
                              <TableCell>{p.amount || "0"}</TableCell>
                              <TableCell>
                                {idx === c.prescription.length - 1 ? `₹${total}` : ""}
                              </TableCell>
                            </TableRow>
                          ))}
                        </React.Fragment>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {tabValue === 1 && (
          <Box>
            {/* Filters */}
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
              
              <TextField
                type="date"
                label="From"
                size="small"
                InputLabelProps={{ shrink: true }}
                value={ipdFromDate}
                onChange={(e) => setIpdFromDate(e.target.value)}
              />
              <TextField
                type="date"
                label="To"
                size="small"
                InputLabelProps={{ shrink: true }}
                value={ipdToDate}
                onChange={(e) => setIpdToDate(e.target.value)}
              />
              <TextField
                label="Search by Patient or Doctor"
                size="small"
                value={ipdSearchTerm}
                onChange={(e) => setIpdSearchTerm(e.target.value)}
                sx={{ flex: 1, minWidth: "200px" }}
              />
              <Button variant="contained" onClick={fetchIpdDispensed}>
                Filter
              </Button>
            </Box>

            {/* Table */}
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ color: "white" }}>Patient</TableCell>
                    <TableCell sx={{ color: "white" }}>Doctor</TableCell>
                    <TableCell sx={{ color: "white" }}>Ward / Room / Bed</TableCell>
                    <TableCell sx={{ color: "white" }}>Medicines</TableCell>
                    <TableCell sx={{ color: "white" }}>Qty</TableCell>
                    <TableCell sx={{ color: "white" }}>Amount</TableCell>
                    <TableCell sx={{ color: "white" }}>Total</TableCell>
                    <TableCell sx={{ color: "white" }}>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loadingIpd ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : filteredIpd.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No dispensed IPD prescriptions found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredIpd.map((c) => {
                      const prescriptionsWithQty = calculateQty(c.prescription);
                      const total = prescriptionsWithQty.reduce(
                        (sum, p) => sum + (p.amount || 0) * (p.quantity || 0),
                        0
                      );
                      return (
                        <TableRow key={c._id}>
                          <TableCell>{c.admissionId?.patientId?.name}</TableCell>
                          <TableCell>
                            {c.admissionId?.doctorId?.firstName}{" "}
                            {c.admissionId?.doctorId?.lastName}
                          </TableCell>
                          <TableCell>
                            {c.admissionId?.ward?.name} / {c.admissionId?.room?.roomNumber} /{" "}
                            {c.admissionId?.bed?.bedNumber}
                          </TableCell>
                          <TableCell>
                            {c.prescription?.map((p, i) => (
                              <div key={i}>{p.tabletName}</div>
                            ))}
                          </TableCell>
                          <TableCell>
                            {prescriptionsWithQty.map((p, i) => (
                              <div key={i}>{p.quantity}</div>
                            ))}
                          </TableCell>
                          <TableCell>
                            {prescriptionsWithQty.map((p, i) => (
                              <div key={i}>₹{p.amount}</div>
                            ))}
                          </TableCell>
                          <TableCell>
                            <strong>₹{total}</strong>
                          </TableCell>
                          <TableCell>
                            {new Date(c.createdAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Box>
      <Footer />
    </>
  );
}
