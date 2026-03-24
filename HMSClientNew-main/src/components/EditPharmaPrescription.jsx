import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector,useDispatch } from "react-redux";
import {
  Box, Button, Card, CardContent, CardHeader, Divider, Grid, TextField, Typography, CircularProgress,
} from "@mui/material";
import Swal from "sweetalert2";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { logout } from "../redux/authSlice";

const EditPharmaPrescription = () => {
  const { prescriptionId } = useParams();
  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();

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
  const [isTokenValid, setIsTokenValid] = useState(null);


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

  const [prescription, setPrescription] = useState({
    medicineName: "",
    dosage: "",
    quantity: "",
    instructions: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/prescriptions/prescriptions/${prescriptionId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.status === 200 && response.data?.prescription) {
          const { tabletName = "", dosageMg = "", quantity = "", description = "" } = response.data.prescription;

          setPrescription({
            medicineName: tabletName,
            dosage: dosageMg.toString(),
            quantity: quantity.toString(),
            instructions: description,
          });
        } else {
          throw new Error("Prescription not found.");
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error Fetching Prescription",
          text: error?.response?.data?.message || error.message,
          confirmButtonColor: "#4c87af",
        });
      }
    };

    fetchPrescription();
  }, [prescriptionId, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPrescription((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!prescription.medicineName.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Medicine Name is required.",
        confirmButtonColor: "#4c87af",
      });
      return;
    }

    try {
      setLoading(true);
      console.log('Updating Prescription ID:', prescriptionId);
console.log('API URL:', `${import.meta.env.VITE_API_BASE_URL}/prescriptions/editpharmaPrescription/${prescriptionId}`);


      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/prescriptions/editpharmaPrescription/${prescriptionId}`,
        {
          tabletName: prescription.medicineName,
          dosageMg: Number(prescription.dosage),
          quantity: Number(prescription.quantity),
          description: prescription.instructions,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Swal.fire({
        icon: "success",
        title: "Prescription Updated!",
        showConfirmButton: false,
        timer: 1200,
      });

      setTimeout(() => navigate("/MedicinesList"), 1200);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error?.response?.data?.message || error.message,
        confirmButtonColor: "#4c87af",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Sidebar />
      <Header />

      <Box sx={{ pt: 10, px: 2, maxWidth: 600, mx: "auto", minHeight: "90vh", pb: 6 }}>
        <Card sx={{ boxShadow: 4, borderRadius: 2 }}>
          <CardHeader
            title={
              <Typography variant="h5" align="center" fontWeight="bold">
                Edit Pharma Prescription
              </Typography>
            }
          />
          <Divider />
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3} direction="column">
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Medicine Name"
                    name="medicineName"
                    value={prescription.medicineName}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Dosage (mg)"
                    name="dosage"
                    type="number"
                    value={prescription.dosage}
                    onChange={handleChange}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Quantity"
                    name="quantity"
                    type="number"
                    value={prescription.quantity}
                    onChange={handleChange}
                  />
                </Grid>

                

                <Grid item xs={12}>
                  <Box display="flex" justifyContent="space-between" gap={2}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                      sx={{
                        backgroundColor: "rgb(76, 135, 175)",
                        "&:hover": { backgroundColor: "#3f729d" },
                        fontWeight: "bold",
                        height: 45,
                        flex: 1,
                      }}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : "Update Prescription"}
                    </Button>

                    <Button
                      variant="outlined"
                      onClick={() => navigate("/MedicinesList")}
                      sx={{
                        fontWeight: "bold",
                        height: 45,
                        flex: 1,
                        borderColor: "rgb(76, 135, 175)",
                        color: "rgb(76, 135, 175)",
                        "&:hover": { borderColor: "#3f729d", backgroundColor: "#f5f5f5" },
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Box>

      <Footer />
    </>
  );
};

export default EditPharmaPrescription;
