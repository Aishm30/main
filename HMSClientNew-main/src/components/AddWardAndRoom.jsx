import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Tabs,
  Tab,
  MenuItem,
} from "@mui/material";
import DomainAddIcon from "@mui/icons-material/DomainAdd";
import HotelIcon from "@mui/icons-material/Hotel";
import LocalHotelIcon from "@mui/icons-material/LocalHotel"; // Bed icon
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/authSlice";

const AddWardAndRoom = () => {
  const [activeTab, setActiveTab] = useState(0);


  // Ward
  const [wardName, setWardName] = useState("");
  const [chargesPerDay, setChargesPerDay] = useState("");
  const [wardError, setWardError] = useState("");
  const [chargeError, setChargeError] = useState("");

  // Room
  const [roomNumber, setRoomNumber] = useState("");
  const [ward, setWard] = useState("");

  // Bed
  const [bedNumber, setBedNumber] = useState("");
  const [roomId, setRoomId] = useState("");
  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);


  // Shared
  const [wards, setWards] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTokenValid, setIsTokenValid] = useState(null);


  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const userRole = useSelector((state) => state.auth.user?.role);

  // Offline detection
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
  
    if (isTokenValid === false || !isAuthenticated || !userRole) {
      autoLogout();
    }
  }, [isTokenValid, isAuthenticated, role, navigate]);
  
const fetchWards = async () => {
  try {
    const res = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/getWards`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );
    setWards(res.data.wards);
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err.message ||
      "Failed to fetch wards.";
    console.error("Error fetching wards:", message);

    Swal.fire({
      icon: "error",
      title: "Fetch Error",
      text: message,
      width: 300,
    });
  }
};


 const fetchRooms = async () => {
  try {
    const res = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/getRooms`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );
    setRooms(res.data.rooms);
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err.message ||
      "Failed to fetch rooms.";
    console.error("Error fetching rooms:", message);

    Swal.fire({
      icon: "error",
      title: "Fetch Error",
      text: message,
      width: 300,
    });
  }
};

  const fetchBeds = async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/getBeds`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );

    const beds = response?.data?.beds;

    if (Array.isArray(beds)) {
      setBeds(beds);
    } else {
      console.warn("Unexpected response format:", response.data);
      Swal.fire("Error", "Unexpected response format for beds", "warning");
    }
  } catch (error) {
    const message =
      error?.response?.data?.error ||
      error?.response?.data?.message ||
      error.message ||
      "Unable to fetch beds";

    console.error("Failed to fetch beds:", message);
    Swal.fire("Error", message, "error");
  }
};



  useEffect(() => {
    fetchWards();
    fetchRooms();
    fetchBeds();
  }, [token]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setError("");
  };

  const handleAddWard = async (e) => {
  e.preventDefault();
  const trimmedName = wardName.trim();
  const trimmedCharge = chargesPerDay.trim();

  if (!trimmedName) {
    setWardError("Ward name is required.");
    return Swal.fire("Error", "Ward name is required", "error");
  }

  if (!trimmedCharge || isNaN(trimmedCharge) || Number(trimmedCharge) <= 0) {
    setChargeError("Valid charges per day are required.");
    return Swal.fire("Error", "Valid charges per day are required", "error");
  }

  if (wards.some((w) => w.name.toLowerCase() === trimmedName.toLowerCase())) {
    setWardError("Ward already exists.");
    return Swal.fire("Warning", "Ward already exists", "warning");
  }

  try {
    setLoading(true);

    // Optional: get IP address (if collected)
    const IPaddress = localStorage.getItem("ipAddress"); // assuming you've saved it earlier

    await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/addWard`,
      {
        name: trimmedName,
        chargesPerDay: trimmedCharge,
        IPaddress,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );

    setWardName("");
    setChargesPerDay("");
    setWardError("");
    setChargeError("");
    await fetchWards();
    Swal.fire("Success", "Ward added successfully", "success");
  } catch (err) {
    const msg = err?.response?.data?.error || "Failed to add ward";
    Swal.fire("Error", msg, "error");
  } finally {
    setLoading(false);
  }
};


  const handleAddRoom = async (e) => {
  e.preventDefault();
  const trimmedRoomNumber = roomNumber.trim();

  if (!trimmedRoomNumber || !ward) {
    return Swal.fire("Error", "Please fill all fields", "error");
  }

  if (
    rooms.some(
      (r) =>
        r.roomNumber.toLowerCase() === trimmedRoomNumber.toLowerCase() &&
        r.wardId === ward
    )
  ) {
    return Swal.fire("Warning", "Room already exists in this ward", "warning");
  }

  try {
    setLoading(true);
    await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/addRoom`,
      { roomNumber: trimmedRoomNumber, wardId: ward },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );

    setRoomNumber("");
    setWard("");
    await fetchRooms();
    Swal.fire("Success", "Room added successfully", "success");
  } catch (err) {
    Swal.fire("Error", "Failed to add room", "error");
  } finally {
    setLoading(false);
  }
};


const handleAddBed = async (e) => {
  e.preventDefault();
  const trimmedBedNumber = bedNumber.trim();

  if (!trimmedBedNumber || !roomId) {
    return Swal.fire("Error", "Please fill all fields", "error");
  }

  if (
    beds.some(
      (b) =>
        b.bedNumber.toLowerCase() === trimmedBedNumber.toLowerCase() &&
        b.roomId === roomId
    )
  ) {
    return Swal.fire("Warning", "Bed already exists in this room", "warning");
  }

  try {
    setLoading(true);

    const IPaddress = localStorage.getItem("IP_ADDRESS"); // ensure this is set elsewhere in your app

    await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/ipd/addBed`,
      {
        bedNumber: trimmedBedNumber,
        roomId,
        IPaddress,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      }
    );

    setBedNumber("");
    setRoomId("");
    await fetchBeds();
    Swal.fire("Success", "Bed added successfully", "success");
  } catch (err) {
    Swal.fire("Error", err.response?.data?.error || "Failed to add bed", "error");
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
                backgroundColor: "#ffffff",
                animation: "fadeIn 0.5s ease-in-out",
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
                You are currently offline. Please check your internet connection and
                try again.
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
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", px: 2, py: 4 }}>
        <Card sx={{ width: "100%", maxWidth: 500, p: 3, boxShadow: 6, borderRadius: 3, position: "relative" }}>
          <Tabs value={activeTab} onChange={handleTabChange} centered>
            <Tab label="Add Ward" />
            <Tab label="Add Room" />
            <Tab label="Add Bed" />
          </Tabs>
          <CardContent>
            {activeTab === 0 && (
              <form onSubmit={handleAddWard}>
                <Box sx={{ textAlign: "center", mt: 4 }}>
                  <DomainAddIcon sx={{ fontSize: 40, color: "#42a5f5" }} />
                </Box>
                <Typography variant="h5" fontWeight="bold" textAlign="center" gutterBottom>
                  Add Ward
                </Typography>
                <TextField label="Ward Name" value={wardName} onChange={(e) => setWardName(e.target.value)} fullWidth sx={{ mb: 2 }} />
                <TextField label="Charges Per Day" value={chargesPerDay} onChange={(e) => setChargesPerDay(e.target.value)} type="number" fullWidth sx={{ mb: 2 }} />
                <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ backgroundColor: "#42a5f5", fontWeight: "bold" }}>
                  {loading ? "Adding..." : "Add Ward"}
                </Button>
              </form>
            )}

            {activeTab === 1 && (
              <form onSubmit={handleAddRoom}>
                <Box sx={{ textAlign: "center", mt: 4 }}>
                  <HotelIcon sx={{ fontSize: 40, color: "#42a5f5" }} />
                </Box>
                <Typography variant="h5" fontWeight="bold" textAlign="center" gutterBottom>
                  Add Room
                </Typography>
                <TextField label="Room Number" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} fullWidth sx={{ mb: 2 }} />
                <TextField label="Select Ward" select value={ward} onChange={(e) => setWard(e.target.value)} fullWidth sx={{ mb: 2 }}>
                  {wards.map((w) => (
                    <MenuItem key={w._id} value={w._id}>
                      {w.name}
                    </MenuItem>
                  ))}
                </TextField>
                <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ backgroundColor: "#42a5f5", fontWeight: "bold" }}>
                  {loading ? "Adding..." : "Add Room"}
                </Button>
              </form>
            )}

            {activeTab === 2 && (
              <form onSubmit={handleAddBed}>
                <Box sx={{ textAlign: "center", mt: 4 }}>
                  <LocalHotelIcon sx={{ fontSize: 40, color: "#42a5f5" }} />
                </Box>
                <Typography variant="h5" fontWeight="bold" textAlign="center" gutterBottom>
                  Add Bed
                </Typography>
                <TextField label="Bed Number" value={bedNumber} onChange={(e) => setBedNumber(e.target.value)} fullWidth sx={{ mb: 2 }} />
                <TextField label="Select Room" select value={roomId} onChange={(e) => setRoomId(e.target.value)} fullWidth sx={{ mb: 2 }}>
                  {rooms.map((room) => (
                    <MenuItem key={room._id} value={room._id}>
                      Room {room.roomNumber} ({room.wardId?.name})
                    </MenuItem>
                  ))}
                </TextField>
                <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ backgroundColor: "#42a5f5", fontWeight: "bold" }}>
                  {loading ? "Adding..." : "Add Bed"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default AddWardAndRoom;
