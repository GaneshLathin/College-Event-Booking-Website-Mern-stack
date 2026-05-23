import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Grid,
  MenuItem,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ScheduleIcon from "@mui/icons-material/Schedule";
import GroupsIcon from "@mui/icons-material/Groups";
import DescriptionIcon from "@mui/icons-material/Description";
import TitleIcon from "@mui/icons-material/Title";
import RuleIcon from "@mui/icons-material/Rule";
import CategoryIcon from "@mui/icons-material/Category";
import CloseIcon from "@mui/icons-material/Close";

const AddEvent = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    image: null,
    rulesAndRegulations: "",
    startTime: "",
    endTime: "",
    date: "",
    teamSize: 1,
  });

  const categories = [
    "Online Events",
    "Gaming",
    "Dance",
    "Music",
    "Quiz",
    "Creative Arts",
    "Performing Arts",
    "Theater Arts",
  ];

  // ------------------ Access Control ------------------
  useEffect(() => {
    const tokenData = localStorage.getItem("jwtToken");
    if (!tokenData) {
      navigate("/");
      return;
    }

    let parsedToken;
    try {
      parsedToken = JSON.parse(tokenData);
    } catch (err) {
      console.error("Invalid token format:", err);
      localStorage.removeItem("jwtToken");
      navigate("/");
      return;
    }

    if (parsedToken.role !== "ADMIN") {
      alert("Access denied: only admins can add events.");
      navigate("/");
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm((prev) => ({ ...prev, image: file }));
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const clearImage = (e) => {
    e.stopPropagation();
    setForm((prev) => ({ ...prev, image: null }));
    setPreviewUrl(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image) return toast.error("Please upload an event banner image!");

    setLoading(true);
    const tokenData = localStorage.getItem("jwtToken");
    const parsedToken = JSON.parse(tokenData);

    const data = new FormData();
    Object.keys(form).forEach((key) => {
      data.append(key, form[key]);
    });

    try {
      await axios.post("http://localhost:8080/api/admin/events/", data, {
        headers: { Authorization: `Bearer ${parsedToken.token}` },
      });
      toast.success("Event added successfully!");
      setForm({
        title: "",
        description: "",
        category: "",
        image: null,
        rulesAndRegulations: "",
        startTime: "",
        endTime: "",
        date: "",
        teamSize: 1,
      });
      setPreviewUrl(null);
    } catch (err) {
      console.error(err);
      toast.error("Upload failed! Please check backend status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #fdf8f8 0%, #f1f5f9 100%)",
        minHeight: "calc(100vh - 76px)",
        width: "100%",
        py: { xs: 4, sm: 6 },
        px: 2,
      }}
    >
      <Container maxWidth="md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: "24px",
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              border: "1px solid rgba(128, 0, 0, 0.08)",
              boxShadow: "0 15px 35px -10px rgba(0,0,0,0.03), 0 1px 3px rgba(0,0,0,0.01)",
              backdropFilter: "blur(20px)",
            }}
          >
            {/* Header */}
            <Box mb={4} textAlign="center">
              <Typography
                variant="h4"
                fontWeight={800}
                color="#800000"
                sx={{ letterSpacing: "-0.5px", mb: 1 }}
              >
                Create New Event
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={500}>
                Fill out the form below to publish a new college event
              </Typography>
            </Box>

            {/* Form */}
            <form onSubmit={handleSubmit} encType="multipart/form-data">
              <Grid container spacing={3}>
                {/* Event Title */}
                <Grid item xs={12}>
                  <TextField
                    label="Event Title"
                    name="title"
                    required
                    fullWidth
                    value={form.title}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <TitleIcon sx={{ color: "#800000", mr: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  />
                </Grid>

                {/* Event Description */}
                <Grid item xs={12}>
                  <TextField
                    label="Event Description"
                    name="description"
                    required
                    fullWidth
                    multiline
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <DescriptionIcon sx={{ color: "#800000", mr: 1, mt: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  />
                </Grid>

                {/* Category Selection */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Category"
                    name="category"
                    required
                    fullWidth
                    value={form.category}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <CategoryIcon sx={{ color: "#800000", mr: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  >
                    <MenuItem value="">-- Select Category --</MenuItem>
                    {categories.map((cat, i) => (
                      <MenuItem key={i} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                {/* Team Size Selection */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Team Size Limit"
                    name="teamSize"
                    required
                    fullWidth
                    value={form.teamSize}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <GroupsIcon sx={{ color: "#800000", mr: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  >
                    <MenuItem value={1}>1 Player (Individual)</MenuItem>
                    <MenuItem value={2}>2 Players</MenuItem>
                    <MenuItem value={4}>4 Players</MenuItem>
                  </TextField>
                </Grid>

                {/* Rules and Regulations */}
                <Grid item xs={12}>
                  <TextField
                    label="Rules & Regulations"
                    name="rulesAndRegulations"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Provide guidelines, eligibility, and code of conduct..."
                    value={form.rulesAndRegulations}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <RuleIcon sx={{ color: "#800000", mr: 1, mt: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  />
                </Grid>

                {/* Date Picker */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    type="date"
                    label="Event Date"
                    name="date"
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={form.date}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <CalendarMonthIcon sx={{ color: "#800000", mr: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  />
                </Grid>

                {/* Start Time */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Start Time"
                    name="startTime"
                    required
                    fullWidth
                    placeholder="e.g. 10:00 AM"
                    value={form.startTime}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <ScheduleIcon sx={{ color: "#800000", mr: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  />
                </Grid>

                {/* End Time */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="End Time"
                    name="endTime"
                    required
                    fullWidth
                    placeholder="e.g. 2:00 PM"
                    value={form.endTime}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <ScheduleIcon sx={{ color: "#800000", mr: 1, opacity: 0.8 }} />,
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "#fff",
                      },
                    }}
                  />
                </Grid>

                {/* Premium Image Upload Zone */}
                <Grid item xs={12}>
                  <Typography variant="body2" fontWeight={600} color="text.secondary" mb={1} ml={0.5}>
                    Event Banner Image *
                  </Typography>
                  <Box
                    component="label"
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "2px dashed rgba(128, 0, 0, 0.25)",
                      borderRadius: "18px",
                      py: previewUrl ? 2 : 4,
                      px: 3,
                      cursor: "pointer",
                      backgroundColor: "rgba(128, 0, 0, 0.01)",
                      transition: "all 0.3s ease",
                      position: "relative",
                      overflow: "hidden",
                      minHeight: "180px",
                      "&:hover": {
                        borderColor: "#800000",
                        backgroundColor: "rgba(128, 0, 0, 0.03)",
                      },
                    }}
                  >
                    <input
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                    />
                    
                    {previewUrl ? (
                      <Box sx={{ width: "100%", textAlign: "center", position: "relative" }}>
                        <img
                          src={previewUrl}
                          alt="Banner Preview"
                          style={{
                            maxWidth: "100%",
                            maxHeight: "220px",
                            borderRadius: "12px",
                            boxShadow: "0 8px 24px -10px rgba(0,0,0,0.15)",
                            objectFit: "cover",
                          }}
                        />
                        <IconButton
                          onClick={clearImage}
                          sx={{
                            position: "absolute",
                            top: -10,
                            right: -10,
                            backgroundColor: "#fff",
                            color: "#800000",
                            border: "1px solid rgba(0,0,0,0.06)",
                            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                            "&:hover": {
                              backgroundColor: "#fff5f5",
                            },
                          }}
                        >
                          <CloseIcon size="small" />
                        </IconButton>
                      </Box>
                    ) : (
                      <>
                        <CloudUploadIcon sx={{ fontSize: 48, color: "#800000", mb: 1.5, opacity: 0.8 }} />
                        <Typography variant="body1" fontWeight={700} color="#800000" mb={0.5}>
                          Click to upload event banner
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                          Drag & drop files or browse. Supports JPG, PNG, WEBP formats.
                        </Typography>
                      </>
                    )}
                  </Box>
                </Grid>

                {/* Submit button */}
                <Grid item xs={12} mt={2}>
                  <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      fullWidth
                      disabled={loading}
                      sx={{
                        py: 1.8,
                        borderRadius: "14px",
                        backgroundColor: "#800000",
                        fontWeight: 700,
                        fontSize: "1rem",
                        boxShadow: "0 10px 25px -6px rgba(128, 0, 0, 0.3)",
                        "&:hover": {
                          backgroundColor: "#5a0000",
                          boxShadow: "0 12px 28px -6px rgba(128, 0, 0, 0.4)",
                        },
                      }}
                    >
                      {loading ? (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <CircularProgress size={20} sx={{ color: "#fff" }} />
                          <Typography variant="body1" fontWeight={700}>Uploading Event Assets...</Typography>
                        </Box>
                      ) : (
                        "Upload and Publish Event"
                      )}
                    </Button>
                  </motion.div>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default AddEvent;
