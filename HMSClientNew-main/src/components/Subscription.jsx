import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Checkbox,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Box,
} from '@mui/material';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import Footer from './Footer';
import Header from './Header';
import Sidebar from './Sidebar';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { logout } from '../redux/authSlice';

const Subscription = () => {
  const [formData, setFormData] = useState({
    activeModules: [],
    startDate: '',
    endDate: '',
    subscriptionPackage: '',
    amount: '',
  });

  const [modules, setModules] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadingModules, setLoadingModules] = useState(true);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isTokenValid, setIsTokenValid] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);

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

  useEffect(() => {
  const verifySession = async () => {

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

  if (isTokenValid === false || !isAuthenticated || !role) {
    autoLogout();
  }
}, [isTokenValid, isAuthenticated, role, navigate]);

  useEffect(() => {
    const fetchModulesAndSubscription = async () => {
      try {
        const [moduleRes, subRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/module/getModule`, {
            headers: { Authorization: `Bearer ${token}`, "x-session-id": sessionId },
          }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/subscriptions/getSubscription`, {
            headers: { Authorization: `Bearer ${token}`, "x-session-id": sessionId },
          }),
        ]);

        const moduleNames = moduleRes.data.moduleDetails.map((m) => m.name);
        setModules(moduleNames);

        const {
          startDate,
          endDate,
          activeModules = [],
          subscriptionPackage = '',
          amount = '',
        } = subRes.data.subscriptionDetails;

        const formatDate = (date) => new Date(date).toISOString().split('T')[0];

        setFormData({
          activeModules: activeModules.length ? activeModules : [],
          startDate: startDate ? formatDate(startDate) : '',
          endDate: endDate ? formatDate(endDate) : '',
          subscriptionPackage,
          amount,
        });

        if (activeModules.length === 0) {
          setErrors((prev) => ({
            ...prev,
            activeModules: 'Please select at least one module.',
          }));
        }
      } catch (error) {
  const backendMessage = error.response?.data?.message || 'Failed to load modules or subscription details.';
  console.error('Error fetching subscription:', error);
  Swal.fire({
    icon: 'error',
    title: 'Oops!',
    text: backendMessage,
  });
}
finally {
        setLoadingModules(false);
        setLoadingSubscription(false);
      }
    };

    if (token) fetchModulesAndSubscription();
  }, [token]);

  const calculateEndDate = (startDate, packageDuration) => {
    const daysMap = {
      '7 days': 7,
      '15 days': 15,
      '30 days': 30,
      '1 year': 365,
    };
    if (startDate && packageDuration) {
      const start = new Date(startDate);
      const end = new Date(start);
      end.setDate(start.getDate() + (daysMap[packageDuration] || 0));
      setFormData((prev) => ({
        ...prev,
        endDate: end.toISOString().split('T')[0],
      }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'startDate' || name === 'subscriptionPackage') {
      calculateEndDate(
        name === 'startDate' ? value : formData.startDate,
        name === 'subscriptionPackage' ? value : formData.subscriptionPackage
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.activeModules?.length) newErrors.activeModules = 'Please select at least one module.';
    if (!formData.startDate) newErrors.startDate = 'Start date is required.';
    if (!formData.endDate) newErrors.endDate = 'End date is required.';
    if (!formData.subscriptionPackage) newErrors.subscriptionPackage = 'Select a package.';
    if (!formData.amount || isNaN(formData.amount)) newErrors.amount = 'Enter a valid amount.';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/subscriptions/updateSubscription`,
        formData,
        { headers: { Authorization: `Bearer ${token}`,  "x-session-id": sessionId  } }
      );

      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: res.data.message || 'Subscription updated successfully!',
      });

      setFormData((prev) => ({ ...prev, ...res.data.updatedSubscription }));
    } catch (error) {
  console.error('Error updating subscription:', error);
  const backendMessage = error.response?.data?.message || 'Failed to update subscription.';
  Swal.fire({
    icon: 'error',
    title: 'Error',
    text: backendMessage,
  });
}
 finally {
      setLoading(false);
    }
  };

   if (!isOnline) {
    return (
      <Box
        sx={{
          height: '100vh',
          bgcolor: '#f0f2f5',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          px: 2,
        }}
      >
        <Card
          sx={{
            maxWidth: 400,
            width: '100%',
            textAlign: 'center',
            p: 4,
            borderRadius: 4,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
            backgroundColor: '#ffffff',
            animation: 'fadeIn 0.5s ease-in-out',
          }}
        >
          <Typography
            variant="h4"
            gutterBottom
            sx={{ color: '#d32f2f', fontWeight: 600 }}
          >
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
      <Box p={4} mt={12} maxWidth={600} mx="auto" position="relative">
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            backgroundColor: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '36px',
            boxShadow: 3,
            zIndex: 2,
            position: 'absolute',
            top: -10,
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <EditNoteIcon sx={{ fontSize: 40, color: '#42a5f5' }} />
        </Box>

        <Card sx={{ p: 4, pt: 8, borderRadius: 3, boxShadow: 4 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom align="center" fontWeight={600}>
              Update Your Subscription
            </Typography>

            <form onSubmit={handleSubmit}>
              <Box mb={3}>
                <FormControl fullWidth error={!!errors.activeModules}>
                  <InputLabel id="active-modules-label">Active Modules</InputLabel>
                  <Select
                    labelId="active-modules-label"
                    multiple
                    value={formData.activeModules}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, activeModules: e.target.value }))
                    }
                    label="Active Modules"
                    renderValue={(selected) => `${selected.length} module(s) selected`}
                  >
                    {loadingModules ? (
                      <MenuItem disabled><CircularProgress size={20} /></MenuItem>
                    ) : (
                      modules.map((module) => (
                        <MenuItem key={module} value={module}>
                          <Checkbox checked={formData.activeModules.includes(module)} />
                          <Typography>{module}</Typography>
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {errors.activeModules && (
                    <Typography color="error" variant="caption">
                      {errors.activeModules}
                    </Typography>
                  )}
                </FormControl>
              </Box>

              <Box mb={2}>
               <TextField
  label="Start Date"
  type="date"
  name="startDate"
  value={formData.startDate}
  onChange={handleInputChange}
  fullWidth
  InputLabelProps={{ shrink: true }}
  inputProps={{ min: new Date().toISOString().split('T')[0] }} // ⛔ prevents past dates
  error={!!errors.startDate}
  helperText={errors.startDate}
/>

              </Box>

              <Box mb={2}>
                <FormControl fullWidth error={!!errors.subscriptionPackage}>
                  <InputLabel>Subscription Package</InputLabel>
                  <Select
                    name="subscriptionPackage"
                    value={formData.subscriptionPackage}
                    onChange={handleInputChange}
                    label="Subscription Package"
                  >
                    <MenuItem value="7 days">7 days</MenuItem>
                    <MenuItem value="15 days">15 days</MenuItem>
                    <MenuItem value="30 days">30 days</MenuItem>
                    <MenuItem value="1 year">1 year</MenuItem>
                  </Select>
                  {errors.subscriptionPackage && (
                    <Typography variant="caption" color="error">
                      {errors.subscriptionPackage}
                    </Typography>
                  )}
                </FormControl>
              </Box>

              <Box mb={2}>
                <TextField
                  label="End Date"
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  fullWidth
                  InputProps={{ readOnly: true }}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.endDate}
                  helperText={errors.endDate}
                />
              </Box>

              <Box mb={2}>
                <TextField
                  label="Subscription Amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  fullWidth
                  error={!!errors.amount}
                  helperText={errors.amount}
                />
              </Box>

              <Box mt={3}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  sx={{ borderRadius: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Update Subscription'}
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default Subscription;
