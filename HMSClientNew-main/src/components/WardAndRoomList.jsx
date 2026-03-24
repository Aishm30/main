// WardAndRoomList.jsx
import React, { useState, useEffect } from "react";
import {
  Box, Tabs, Tab, Card, CardContent, Container, Typography,
  List, ListItem, ListItemText, IconButton, Stack,
  TextField, Button, Divider, FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import HotelIcon from "@mui/icons-material/Hotel";
import RoomIcon from "@mui/icons-material/MeetingRoom";
import axios from "axios";
import Swal from "sweetalert2";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { logout } from "../redux/authSlice";
import BedIcon from "@mui/icons-material/SingleBed";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Menu from '@mui/material/Menu';



const WardAndRoomList = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [wards, setWards] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [editWard, setEditWard] = useState("");
  const [editRoom, setEditRoom] = useState(null);
  const [newWardName, setNewWardName] = useState("");
  const [newCharges, setNewCharges] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [newRoomNumber, setNewRoomNumber] = useState("");
  const [newRoomWard, setNewRoomWard] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [beds, setBeds] = useState([]);

const [menuRoomId, setMenuRoomId] = useState(null); // room ID for menu actions

  const [editBed, setEditBed] = useState(null);
  const [newBedNumber, setNewBedNumber] = useState("");
  const [newBedRoom, setNewBedRoom] = useState("");
  const [IPaddress, setIPaddress] = useState("");
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const token = useSelector((state) => state.auth.token);
  const sessionId = useSelector((state) => state.auth.sessionId);
  const [isTokenValid, setIsTokenValid] = useState(null);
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

  // Handle token validation

  const dispatch = useDispatch();
  const navigate = useNavigate();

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
    setWards(res.data.wards || []);
  } catch (err) {
    console.error("Fetch Wards Error:", err);
    const errorMessage = err.response?.data?.message || "Could not fetch wards";
    Swal.fire("Error", errorMessage, "error");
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
    setRooms(res.data.rooms || []);
  } catch (err) {
    console.error("Fetch Rooms Error:", err);
    const errorMessage = err.response?.data?.message || "Could not fetch rooms";
    Swal.fire("Error", errorMessage, "error");
  }
};


if (isOnline) {
  fetchWards();
  fetchRooms();
  fetchBeds(); // 👈 ADD THIS
}

  }, [isOnline]);
  const fetchBeds = async () => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/ipd/getBeds`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-session-id": sessionId,
      },
    });
    setBeds(res.data.beds || []);
  } catch (err) {
    console.error("Fetch Beds Error:", err);
    const errorMessage = err.response?.data?.message || "Could not fetch beds";
    Swal.fire("Error", errorMessage, "error");
  }
};

const handleMenuOpen = (event, roomId) => {
  setMenuAnchorEl(event.currentTarget);
  setMenuRoomId(roomId);
};

const handleMenuClose = () => {
  setMenuAnchorEl(null);
  setMenuRoomId(null);
};

const handleEditRoom = () => {
  const room = rooms.find(r => r._id === menuRoomId);
  if (room) {
    setEditRoom(room);
    setNewRoomNumber(room.roomNumber);
    setNewRoomWard(room.wardId?._id || "");
  }
  handleMenuClose();
};

const handleDeleteRoom = async () => {
  const room = rooms.find(r => r._id === menuRoomId);
  if (room) {
    await handleRoomDelete(room.roomNumber, room.wardId._id);
  }
  handleMenuClose();
};

  // === Delete Handlers ===
  const handleWardDelete = async (name) => {
    const confirm = await Swal.fire({
      title: `Delete ${name}?`,
      text: "Are you sure you want to delete this ward?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
    });

    if (confirm.isConfirmed) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/ipd/deleteWard`, {
          data: { name },
          headers: { Authorization: `Bearer ${token}` },
        });
        setWards(wards.filter((w) => w.name !== name));
        Swal.fire("Deleted", "Ward deleted successfully", "success");
      } catch (err) {
  console.error("Delete Ward Error:", err);
  const errorMessage = err.response?.data?.message || "Could not delete ward";
  Swal.fire("Error", errorMessage, "error");
}

    }
  };

  const handleRoomDelete = async (roomNumber, wardId) => {
    const confirm = await Swal.fire({
      title: `Delete Room ${roomNumber}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
    });

    if (confirm.isConfirmed) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/ipd/deleteRoom`, {
          data: { roomNumber, wardId },
          headers: { Authorization: `Bearer ${token}` },
        });
        setRooms(rooms.filter((r) => !(r.roomNumber === roomNumber && r.wardId._id === wardId)));
        Swal.fire("Deleted", "Room deleted successfully", "success");
      } catch (err) {
  console.error("Delete Room Error:", err);
  const errorMessage = err.response?.data?.message || "Could not delete room";
  Swal.fire("Error", errorMessage, "error");
}
    }
    


  };

 const handleBedDelete = async (bedNumber, roomId) => {
  const confirm = await Swal.fire({
    title: `Delete Bed ${bedNumber}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
  });

  if (confirm.isConfirmed) {
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/ipd/deleteBed`, {
        data: { bedNumber, roomId },
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      });
      fetchBeds(); // Refresh bed list
      Swal.fire("Deleted", "Bed deleted successfully", "success");
    } catch (error) {
  console.error("Failed to delete bed:", error);
  const errorMessage = error.response?.data?.message || "Could not delete bed";
  Swal.fire("Error", errorMessage, "error");
}

  }
};



  const handleMenuBedOpen = (event, bed) => {
  setMenuAnchorEl(event.currentTarget);
  setSelectedBed(bed);
};

const handleMenuBedClose = () => {
  setMenuAnchorEl(null);
  setSelectedBed(null);
};
  // === Update Handlers ===
  const handleWardUpdate = async () => {
    setIsUpdating(true);
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/ipd/updateWard`, {
        oldName: editWard,
        newName: newWardName,
        chargesPerDay: newCharges,
      }, {
        headers: { Authorization: `Bearer ${token}`, "x-session-id": sessionId },
      });
      setWards(wards.map(w =>
        w.name === editWard ? { ...w, name: newWardName, chargesPerDay: newCharges } : w
      ));
      setEditWard("");
      setNewWardName("");
      setNewCharges("");
      Swal.fire("Updated", "Ward updated successfully", "success");
    } catch (error) {
  const errorMessage = error.response?.data?.message || "Update failed";
  Swal.fire("Error", errorMessage, "error");
}
 finally {
      setIsUpdating(false);
    }
  };

  const handleRoomUpdate = async () => {
    setIsUpdating(true);
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/ipd/updateRoom`, {
        oldRoomNumber: editRoom.roomNumber,
        wardId: editRoom.wardId._id,
        newRoomNumber,
        newWardId: newRoomWard,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-session-id": sessionId,
        },
      });

      const updatedWard = wards.find(w => w._id === newRoomWard);

      setRooms(rooms.map(r =>
        r._id === editRoom._id
          ? {
              ...r,
              roomNumber: newRoomNumber,
              wardId: updatedWard || { _id: newRoomWard, name: "Unknown" }
            }
          : r
      ));

      setEditRoom(null);
      setNewRoomNumber("");
      setNewRoomWard("");
      Swal.fire("Updated", "Room updated successfully", "success");
    } catch (error) {
  const errorMessage = error.response?.data?.message || "Room update failed";
  Swal.fire("Error", errorMessage, "error");
}
 finally {
      setIsUpdating(false);
    }

  };
   const handleBedUpdate = async () => {
  if (!editBed) return;

  try {
    setIsUpdating(true);
    await axios.put(`${import.meta.env.VITE_API_BASE_URL}/ipd/updateBed`, {
      oldBedNumber: editBed.bedNumber,
      roomId: editBed.roomId._id,
      newBedNumber,
      newRoomId: newBedRoom,
      IPaddress,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-session-id": sessionId,
      },
    });

    setEditBed(null);
    setNewBedNumber("");
    setNewBedRoom("");
    fetchBeds(); // Refresh bed list
    Swal.fire("Updated", "Bed updated successfully", "success");
  } catch (error) {
  const errorMessage = error.response?.data?.message || "Could not update bed";
  Swal.fire("Error", errorMessage, "error");
}
finally {
    setIsUpdating(false);
  }
};


  const filteredRooms = rooms.filter((room) => {
    const roomNumberMatch = room.roomNumber?.toString().toLowerCase().includes(searchQuery.toLowerCase());
    const wardNameMatch = room.wardId?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    return roomNumberMatch || wardNameMatch;
  });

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
      <Box sx={{ px: 2, pt: 12, pb: 10, maxWidth: "900px", mx: "auto" }}>
        <Container maxWidth="sm">
          <Tabs value={tabIndex} onChange={(_, val) => setTabIndex(val)} centered>
            <Tab icon={<HotelIcon />} label="Ward List" />
            <Tab icon={<RoomIcon />} label="Room List" />
            <Tab icon={<BedIcon />} label="Bed List" />
          </Tabs>

          <Card sx={{ mt: 4 }}>
            <CardContent>
              {tabIndex === 0 ? (
                <>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Wards
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  {wards.map((ward) => (
                    <ListItem
                      key={ward._id}
                      sx={{ backgroundColor: "#f5f5f5", mb: 1, borderRadius: 2, px: 2 }}
                      secondaryAction={
                        <Stack direction="row">
                          <IconButton onClick={() => {
                            setEditWard(ward.name);
                            setNewWardName(ward.name);
                            setNewCharges(ward.chargesPerDay);
                          }}>
                            <EditIcon color="primary" />
                          </IconButton>
                          <IconButton onClick={() => handleWardDelete(ward.name)}>
                            <DeleteIcon color="error" />
                          </IconButton>
                        </Stack>
                      }
                    >
                      <ListItemText primary={`${ward.name} - ₹${ward.chargesPerDay}/day`} />
                    </ListItem>
                  ))}

                  {editWard && (
                    <Box mt={3}>
                      <TextField
                        fullWidth label="New Ward Name"
                        value={newWardName}
                        onChange={(e) => setNewWardName(e.target.value)}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth label="New Charges Per Day"
                        type="number"
                        value={newCharges}
                        onChange={(e) => setNewCharges(e.target.value)}
                        sx={{ mb: 2 }}
                      />
                      <Button
                        fullWidth variant="contained"
                        onClick={handleWardUpdate}
                        disabled={isUpdating}
                      >
                        {isUpdating ? "Updating..." : "Update Ward"}
                      </Button>
                    </Box>
                  )}
                </>
              ) : tabIndex === 1 ? (
                <>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Rooms
                  </Typography>
                  <TextField
                    fullWidth
                    label="Search by Ward Name or Room Number"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{ mb: 2 }}
                  />

                  <Divider sx={{ mb: 2 }} />
                  {filteredRooms.map((room) => (
                    <ListItem
                      key={room._id}
                      sx={{ backgroundColor: "#f5f5f5", mb: 1, borderRadius: 2, px: 2 }}
                      secondaryAction={
                        <Stack direction="row">
                          <IconButton onClick={() => {
                            setEditRoom(room);
                            setNewRoomNumber(room.roomNumber);
                            setNewRoomWard(room.wardId?._id || "");
                          }}>
                            <EditIcon color="primary" />
                          </IconButton>
                          <IconButton onClick={() => handleRoomDelete(room.roomNumber, room.wardId._id)}>
                            <DeleteIcon color="error" />
                          </IconButton>
                        </Stack>
                      }
                    >
                      <ListItemText
                        primary={`Room ${room.roomNumber} - Ward: ${room.wardId?.name || "N/A"}`}
                      />
                    </ListItem>
                  ))}

                  {editRoom && (
                    <Box mt={3}>
                      <TextField
                        fullWidth label="Room Number"
                        value={newRoomNumber}
                        onChange={(e) => setNewRoomNumber(e.target.value)}
                        sx={{ mb: 2 }}
                      />
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Ward</InputLabel>
                        <Select
                          value={newRoomWard}
                          label="Ward"
                          onChange={(e) => setNewRoomWard(e.target.value)}
                        >
                          {wards.map((ward) => (
                            <MenuItem key={ward._id} value={ward._id}>
                              {ward.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <Button
                        fullWidth variant="contained"
                        onClick={handleRoomUpdate}
                        disabled={isUpdating}
                      >
                        {isUpdating ? "Updating..." : "Update Room"}
                      </Button>
                    </Box>
                  )}
                </>
              ): (
  <>
    <Typography variant="h5" fontWeight="bold" gutterBottom>
      Beds
    </Typography>
    <Divider sx={{ mb: 2 }} />
    {beds.map((bed) => (
  <ListItem
    key={bed._id}
    sx={{ backgroundColor: "#f5f5f5", mb: 1, borderRadius: 2, px: 2 }}
    secondaryAction={
      <Stack direction="row">
        <IconButton onClick={() => {
          setEditBed(bed);
          setNewBedNumber(bed.bedNumber);
          setNewBedRoom(bed.roomId?._id || "");
        }}>
          <EditIcon color="primary" />
        </IconButton>
        <IconButton onClick={() => handleBedDelete(bed.bedNumber, bed.roomId._id)}>
          <DeleteIcon color="error" />
        </IconButton>
      </Stack>
    }
  >
    <ListItemText
      primary={`Bed ${bed.bedNumber}`}
      secondary={`Room: ${bed.roomId?.roomNumber || "N/A"} | Occupied: ${bed.isOccupied ? "Yes" : "No"}`}
    />
  </ListItem>
))}


    {editBed && (
      <Box mt={3}>
        <TextField
          fullWidth
          label="Bed Number"
          value={newBedNumber}
          onChange={(e) => setNewBedNumber(e.target.value)}
          sx={{ mb: 2 }}
        />
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Room</InputLabel>
          <Select
            value={newBedRoom}
            label="Room"
            onChange={(e) => setNewBedRoom(e.target.value)}
          >
            {rooms.map((room) => (
              <MenuItem key={room._id} value={room._id}>
                {room.roomNumber}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          fullWidth
          variant="contained"
          onClick={handleBedUpdate}
          disabled={isUpdating}
        >
          {isUpdating ? "Updating..." : "Update Bed"}
        </Button>
      </Box>
    )}
  </>
)}
            </CardContent>
          </Card>
        </Container>
      </Box>
      <Footer />
    </>
  );
};

export default WardAndRoomList;
