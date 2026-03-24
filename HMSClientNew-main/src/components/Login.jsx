import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Avatar,
  Link,
  CircularProgress,
  CssBaseline,
} from '@mui/material';
import { Visibility, VisibilityOff, LocalHospital } from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../redux/authSlice';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const MotionCard = motion.create(Card);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const backgroundImg = './Femaledoc.jpg';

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

  const handleLogin = async () => {
    let isValid = true;
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setEmailError('Enter a valid email');
      isValid = false;
    } else {
      setEmailError('');
    }

    if (!trimmedPassword) {
      setPasswordError('Password is required');
      isValid = false;
    } else {
      setPasswordError('');
    }

    if (!isValid) {
      await Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fix the errors and try again.',
      });
      return;
    }

    setIsLoading(true);
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

    try {
      const response = await axios.post(`${apiBaseUrl}/api/login`, {
        email: trimmedEmail,
        password: trimmedPassword,
      });

      const { subscriptionExpired, remainingDays, user, token, sessionId } = response.data;

      if (subscriptionExpired) {
        await Swal.fire({
          icon: 'error',
          title: 'Subscription Expired',
          text: 'Please renew your subscription to continue.',
        });
        setWarningMessage('Your subscription has expired.');
        return;
      }

      if (user && remainingDays >= 0 && sessionId) {
        dispatch(loginSuccess({ token, user, sessionId }));
         
        
        await Swal.fire({
          icon: 'success',
          title: 'Login Successful',
          timer: 2000,
          showConfirmButton: false,
        });
        navigate('/dashboard');
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: 'Invalid email or password.',
        });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed.';
      await Swal.fire({
        icon: 'error',
        title: 'Login Error',
        text: msg,
      });
    } finally {
      setIsLoading(false);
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
    <CssBaseline />
    <Box
      sx={{
        width: '100vw',
        height: '100vh',
        backgroundImage: `url(${backgroundImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        p: { xs: 2, md: 4 },
        overflow: 'hidden',
      }}
    >
      {/* Overlay only for mobile/tablet */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: {
            xs: 'rgba(0,0,0,0.4)',
            md: 'rgba(0,0,0,0.4)',
            lg: 'transparent',
          },
          zIndex: 0,
        }}
      />

      {/* Headline & Subheadline — hidden on xs/md, shown on lg */}
      <Box
        sx={{
          display: { xs: 'none', md: 'none', lg: 'flex' },
          position: 'relative',
          zIndex: 1,
          color: 'white',
          maxWidth: { lg: '50%' },
          p: { lg: 10 },
          textAlign: 'left',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
          fontFamily: `'Merriweather', serif`,
          transform: 'translateY(30%)',
        }}
      >
        <Typography variant="h3" fontWeight="700" mb={2}>
          Your Gateway to Smarter Healthcare
        </Typography>
        <Typography variant="h6" maxWidth="90%">
          Empower doctors, nurses, and admins with secure, instant access to patient care systems.
        </Typography>
      </Box>

      {/* Login Card */}
      <MotionCard
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 480,
          pt: 8,
          px: 4,
          pb: 4,
          borderRadius: 4,
          textAlign: 'center',
          backgroundColor: {
            xs: 'rgba(255, 255, 255, 0.95)',
            md: 'rgba(255, 255, 255, 0.95)',
            lg: 'rgba(255, 255, 255, 0.9)',
          },
          backdropFilter: {
            xs: 'blur(12px)',
            md: 'blur(12px)',
            lg: 'blur(10px)',
          },
          border: {
            xs: '2px solid rgba(0,0,0,0.2)',
            md: '2px solid rgba(0,0,0,0.2)',
            lg: '1px solid rgba(255,255,255,0.3)',
          },
          boxShadow: {
            xs: '0 8px 40px rgba(0,0,0,0.4)',
            md: '0 8px 40px rgba(0,0,0,0.4)',
            lg: '0 8px 32px rgba(0,0,0,0.15)',
          },
          overflow: 'visible',
        }}
      >
        <Avatar
          sx={{
            width: 80,
            height: 80,
            background: 'linear-gradient(135deg, #3c91b4, #5eb8de)',
            mx: 'auto',
            mb: -5,
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translate(-50%, -50%)',
            boxShadow: 3,
          }}
        >
          <LocalHospital fontSize="large" />
        </Avatar>

        <Typography variant="h4" fontWeight="700" mb={4}>
          Hospital Login
        </Typography>

        <TextField
          fullWidth
          label="Email"
          variant="outlined"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={!!emailError}
          helperText={emailError}
          sx={{ mb: 3 }}
        />

        <TextField
          fullWidth
          label="Password"
          type={showPassword ? 'text' : 'password'}
          variant="outlined"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={!!passwordError}
          helperText={passwordError}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <Box textAlign="right" mb={3}>
          <Link href="#" underline="hover" fontSize="0.9rem">
            Forgot Password?
          </Link>
        </Box>

        <Button
          fullWidth
          variant="contained"
          onClick={handleLogin}
          disabled={isLoading}
          sx={{
            py: 1.4,
            borderRadius: 3,
            fontSize: '1rem',
            background: 'linear-gradient(135deg, #3c91b4, #5eb8de)',
            color: '#fff',
            fontWeight: 700,
            transition: 'all 0.3s ease',
            '&:hover': {
              background: 'linear-gradient(135deg, #337aa3, #4fa7c9)',
              transform: 'translateY(-2px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            },
          }}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : 'LOGIN'}
        </Button>

        {warningMessage && (
          <Typography variant="body2" color="error" mt={3}>
            {warningMessage}
          </Typography>
        )}
      </MotionCard>
    </Box>
  </>
);




};

export default Login;
