import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  IconButton,
} from "@mui/material";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";

const RoleList = () => {
  const [roles, setRoles] = useState([]);
  const [editRole, setEditRole] = useState(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);
  const token = useSelector((state) => state.auth.token);
  const [isTokenValid, setIsTokenValid] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/role/getRole`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.data.code === 200) {
        setRoles(response.data.roleDetails);
      }
    } catch {
      Swal.fire("Error", "Failed to load roles", "error");
    }
  };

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
    if (!isTokenValid || !isAuthenticated || !role) {
      Swal.fire({
        icon: "warning",
        title: "Unauthorized Access",
        text: "You are not authorized. Please log in again.",
        confirmButtonText: "Go to Login",
        allowOutsideClick: false,
      }).then(() => {
        navigate("/");
      });
    }
  }, [isTokenValid, isAuthenticated, role, navigate]);

  if (!isOnline) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#f5f5f5",
        }}
      >
        <Card sx={{ p: 4, maxWidth: 400 }}>
          <Typography variant="h5" color="error" textAlign="center" gutterBottom>
            🔌 You are offline
          </Typography>
          <Typography textAlign="center">
            Please check your internet connection and try again.
          </Typography>
        </Card>
      </Box>
    );
  }

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This role will be deleted permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/role/deleteRole/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        Swal.fire("Deleted!", "Role has been deleted.", "success");
        fetchRoles();
      } catch {
        Swal.fire("Error", "Failed to delete role", "error");
      }
    }
  };

  const handleEdit = (role) => {
    setEditRole(role._id);
    setNewRoleName(role.roleName);
  };

  const handleSave = async () => {
    if (!newRoleName.trim()) {
      Swal.fire("Warning", "Role name cannot be empty", "warning");
      return;
    }

    try {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/role/editRole/${editRole}`,
        { roleName: newRoleName },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      Swal.fire("Success", "Role updated successfully", "success");
      setEditRole(null);
      setNewRoleName("");
      fetchRoles();
    } catch {
      Swal.fire("Error", "Failed to update role", "error");
    }
  };

  return (
    <>
      <Header />
      <Sidebar />
      <Box sx={{ maxWidth: 450, mx: "auto", pt: 14, px: 2, minHeight: "100vh" }}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h5" fontWeight="bold" align="center" gutterBottom>
              Role List
            </Typography>

            {roles.length > 0 ? (
              <Grid container spacing={2} direction="column">
                {roles.map((role) => (
                  <Grid item xs={12} key={role._id}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        px: 2,
                        py: 1.5,
                        border: "1px solid #ddd",
                        borderRadius: 2,
                        bgcolor:
                          editRole === role._id
                            ? "rgba(0, 150, 136, 0.08)"
                            : "background.paper",
                        boxShadow: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: "1.05rem",
                          fontWeight: 500,
                          maxWidth: "70%",
                          wordBreak: "break-word",
                        }}
                      >
                        {role.roleName}
                      </Typography>

                      <Box sx={{ display: "flex", gap: 1 }}>
                        <IconButton
                          onClick={() => handleEdit(role)}
                          color="success"
                          size="small"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          onClick={() => handleDelete(role._id)}
                          color="error"
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography align="center" color="text.secondary">
                No roles found
              </Typography>
            )}

            {editRole && (
              <Box sx={{ mt: 4 }}>
                <TextField
                  fullWidth
                  label="Enter new role name"
                  variant="outlined"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                />
                <Button
                  onClick={handleSave}
                  variant="contained"
                  color="primary"
                  sx={{ mt: 2 }}
                  fullWidth
                >
                  Update Role
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default RoleList;
