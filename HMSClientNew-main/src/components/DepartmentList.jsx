import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  TextField,
  Button,
  Divider,
  useMediaQuery,
  InputAdornment,
  Grid,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import Swal from "sweetalert2";
import axios from "axios";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [editDepartment, setEditDepartment] = useState(null);
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [searchTerm, setSearchTerm] = useState(""); // ✅ Search term
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const token = useSelector((state) => state.auth.token);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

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
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/department/getDepartment`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.code === 200) {
        setDepartments(response.data.departmentDetails);
      }
    } catch (error) {
      Swal.fire("Error", "Failed to load departments", "error");
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the department.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#4caf50",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await confirmDelete(id);
      }
    });
  };

  const confirmDelete = async (id) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/department/deleteDepartment/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire("Deleted!", "Department deleted successfully", "success");
      fetchDepartments();
    } catch (error) {
      Swal.fire("Error", "Failed to delete department", "error");
    }
  };

  const handleEdit = (department) => {
    setEditDepartment(department._id);
    setNewDepartmentName(department.departmentName);
  };

  const handleSave = async () => {
    if (!newDepartmentName.trim()) {
      Swal.fire("Warning", "Department name cannot be empty", "warning");
      return;
    }

    try {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/department/editDepartment/${editDepartment}`,
        { departmentName: newDepartmentName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire("Success!", "Department updated successfully", "success");
      setEditDepartment(null);
      setNewDepartmentName("");
      fetchDepartments();
    } catch (error) {
      Swal.fire("Error", "Failed to update department", "error");
    }
  };

  const filteredDepartments = departments.filter((dept) =>
    dept.departmentName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            You are currently offline. Please check your internet connection and try again.
          </Typography>
        </Card>
      </Box>
    );
  }

  return (
    <>
      <Header />
      <Sidebar />
      <Box sx={{ pt: 10, px: 2, maxWidth: 500, mx: "auto", minHeight: "90vh" }}>
        <Card sx={{ boxShadow: 4, borderRadius: 1 }}>
          <CardContent>
            <Typography variant="h5" align="center" gutterBottom fontWeight="bold">
              Department List
            </Typography>

            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Search Department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                sx: { borderRadius: 3 },
              }}
              sx={{ mb: 2 }}
            />

            <Divider sx={{ mb: 2 }} />

            {filteredDepartments.length > 0 ? (
              <Box display="flex" flexDirection="column" gap={2}>
                {filteredDepartments.map((dept) => (
                  <Box
                    key={dept._id}
                    sx={{
                      display: "flex",
                      flexDirection: isMobile ? "column" : "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      border: "1px solid #ddd",
                      p: 2,
                      borderRadius: 1,
                      bgcolor:
                        editDepartment === dept._id ? "#e0f2f1" : "#f9f9f9",
                      boxShadow: 1,
                      transition: "0.3s",
                      "&:hover": { boxShadow: "0 0 8px #c8e6c9" },
                    }}
                  >
                    <Typography>{dept.departmentName}</Typography>
                    <Box display="flex" gap={1} mt={isMobile ? 1 : 0}>
                      <IconButton color="success" onClick={() => handleEdit(dept)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDelete(dept._id)}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography align="center" color="text.secondary">
                No departments found
              </Typography>
            )}

            {editDepartment && (
              <Box mt={4}>
                <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                  Update Department
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      variant="outlined"
                      label="New Department Name"
                      value={newDepartmentName}
                      onChange={(e) => setNewDepartmentName(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{
                        backgroundColor: "#4caf50",
                        "&:hover": { backgroundColor: "#388e3c" },
                        fontWeight: "bold",
                      }}
                      onClick={handleSave}
                    >
                      Save Changes
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
      <Footer />
    </>
  );
};

export default DepartmentList;
