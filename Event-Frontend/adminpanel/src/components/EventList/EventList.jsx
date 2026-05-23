import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import {
  Box,
  Button,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ScheduleIcon from "@mui/icons-material/Schedule";
import GroupsIcon from "@mui/icons-material/Groups";
import RuleIcon from "@mui/icons-material/Rule";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InfoIcon from "@mui/icons-material/Info";

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [editEvent, setEditEvent] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const navigate = useNavigate();

  const categories = [
    "All",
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
      alert("Access denied: only admins can view events.");
      navigate("/");
    }
  }, [navigate]);

  const fetchEvents = async () => {
    try {
      const token = JSON.parse(localStorage.getItem("jwtToken")).token;
      const res = await axios.get("http://localhost:8080/api/admin/events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(res.data);
    } catch (error) {
      toast.error("Failed to load events. Check backend status.");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleEdit = (event) => {
    setEditEvent({
      ...event,
      rulesAndRegulations: event.rulesAndRegulations || "",
      startTime: event.startTime || "",
      endTime: event.endTime || "",
      date: event.date || "",
      teamSize: event.teamSize || 1,
      registrationClosed: event.registrationClosed || false,
    });
    setPreviewUrl(event.image);
    setShowDialog(true);
  };

  const handleClose = () => {
    setShowDialog(false);
    setEditEvent(null);
    setPreviewUrl(null);
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setEditEvent((prev) => ({ ...prev, [name]: val }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditEvent((prev) => ({ ...prev, image: file }));
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async () => {
    try {
      const token = JSON.parse(localStorage.getItem("jwtToken")).token;

      const formData = new FormData();
      formData.append("title", editEvent.title);
      formData.append("description", editEvent.description);
      formData.append("category", editEvent.category);
      formData.append("rulesAndRegulations", editEvent.rulesAndRegulations);
      formData.append("startTime", editEvent.startTime);
      formData.append("endTime", editEvent.endTime);
      formData.append("date", editEvent.date);
      formData.append("teamSize", editEvent.teamSize);
      formData.append("registrationClosed", editEvent.registrationClosed);

      if (editEvent.image && typeof editEvent.image !== "string") {
        formData.append("image", editEvent.image);
      }

      await axios.put(`http://localhost:8080/api/admin/events/${editEvent.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Event updated successfully!");
      setShowDialog(false);
      fetchEvents();
    } catch (error) {
      toast.error("Failed to update event");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event? This action is irreversible.")) return;

    try {
      const token = JSON.parse(localStorage.getItem("jwtToken")).token;
      await axios.delete(`http://localhost:8080/api/admin/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Event deleted successfully!");
      fetchEvents();
    } catch (error) {
      toast.error("Delete operation failed.");
    }
  };

  // Filter events
  const filteredEvents = events.filter(
    (ev) => selectedCategory === "All" || ev.category === selectedCategory
  );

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
      <Container maxWidth="lg">
        {/* Header */}
        <Box mb={4} display="flex" flexDirection={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems="center" gap={2}>
          <Box>
            <Typography variant="h4" fontWeight={800} color="#800000" sx={{ letterSpacing: "-0.5px", mb: 0.5 }}>
              All Events Panel
            </Typography>
            <Typography variant="body1" color="text.secondary" fontWeight={500}>
              View, edit, filter, or remove campus events
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => navigate("/add")}
            sx={{
              borderRadius: "12px",
              py: 1.2,
              px: 3,
              backgroundColor: "#800000",
              fontWeight: 700,
              boxShadow: "0 6px 20px rgba(128, 0, 0, 0.2)",
              "&:hover": {
                backgroundColor: "#5a0000",
              },
            }}
          >
            + Create Event
          </Button>
        </Box>

        {/* Category Pill Filters */}
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            overflowX: "auto",
            pb: 2,
            mb: 4,
            "&::-webkit-scrollbar": { height: "6px" },
            "&::-webkit-scrollbar-thumb": { backgroundColor: "#e2e8f0", borderRadius: "3px" },
          }}
        >
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                clickable
                onClick={() => setSelectedCategory(cat)}
                sx={{
                  py: 2.2,
                  px: 1.5,
                  borderRadius: "30px",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  backgroundColor: isSelected ? "#800000" : "#fff",
                  color: isSelected ? "#fff" : "#475569",
                  border: isSelected ? "1px solid #800000" : "1px solid rgba(0,0,0,0.06)",
                  boxShadow: isSelected ? "0 6px 15px -4px rgba(128,0,0,0.3)" : "none",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: isSelected ? "#800000" : "#f1f5f9",
                  },
                }}
              />
            );
          })}
        </Box>

        {/* Dynamic Event Grid */}
        {filteredEvents.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              textAlign: "center",
              borderRadius: "20px",
              backgroundColor: "rgba(255,255,255,0.7)",
              border: "1px dashed rgba(128,0,0,0.15)",
            }}
          >
            <InfoIcon sx={{ fontSize: 48, color: "#800000", opacity: 0.6, mb: 2 }} />
            <Typography variant="h6" fontWeight={700} color="text.secondary">
              No events found under this category.
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Click "+ Create Event" or select another category filter.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            <AnimatePresence>
              {filteredEvents.map((event) => (
                <Grid item xs={12} sm={6} md={4} key={event.id} component={motion.div} layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                >
                  <Card
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: "20px",
                      border: "1px solid rgba(128, 0, 0, 0.05)",
                      boxShadow: "0 10px 25px -10px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.01)",
                      overflow: "hidden",
                      transition: "transform 0.3s ease, box-shadow 0.3s ease",
                      backgroundColor: "#fff",
                      "&:hover": {
                        transform: "translateY(-6px)",
                        boxShadow: "0 20px 35px -10px rgba(128, 0, 0, 0.08), 0 4px 6px -2px rgba(128,0,0,0.02)",
                        "& .event-card-img": { transform: "scale(1.04)" },
                      },
                    }}
                  >
                    {/* Image Header with Hover Scale */}
                    <Box sx={{ position: "relative", overflow: "hidden", height: "200px" }}>
                      <CardMedia
                        component="img"
                        image={event.image}
                        alt={event.title}
                        className="event-card-img"
                        sx={{
                          height: "100%",
                          transition: "transform 0.4s ease",
                          objectFit: "cover",
                        }}
                      />
                      {/* Category Badge overlay */}
                      <Chip
                        label={event.category}
                        sx={{
                          position: "absolute",
                          top: 12,
                          left: 12,
                          backgroundColor: "rgba(128, 0, 0, 0.85)",
                          backdropFilter: "blur(4px)",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          height: "26px",
                          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                        }}
                      />
                      {/* Registration Status Badge */}
                      <Chip
                        label={event.registrationClosed ? "Closed" : "Open"}
                        color={event.registrationClosed ? "error" : "success"}
                        sx={{
                          position: "absolute",
                          top: 12,
                          right: 12,
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          height: "26px",
                          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                        }}
                      />
                    </Box>

                    {/* Content Section */}
                    <CardContent sx={{ p: 3, flexGrow: 1, display: "flex", flexDirection: "column" }}>
                      <Typography variant="h6" fontWeight={800} color="#800000" sx={{ mb: 1.5, lineHeight: 1.3 }}>
                        {event.title}
                      </Typography>
                      
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={500}
                        sx={{
                          mb: 2.5,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          height: "60px",
                          lineHeight: 1.4,
                        }}
                      >
                        {event.description}
                      </Typography>

                      {/* Meta Columns */}
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 3, mt: "auto" }}>
                        <Box display="flex" alignItems="center" gap={1.2}>
                          <CalendarMonthIcon sx={{ fontSize: 18, color: "#800000" }} />
                          <Typography variant="body2" fontWeight={600} color="text.secondary">
                            {event.date}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" gap={1.2}>
                          <ScheduleIcon sx={{ fontSize: 18, color: "#800000" }} />
                          <Typography variant="body2" fontWeight={600} color="text.secondary">
                            {event.startTime} - {event.endTime}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" gap={1.2}>
                          <GroupsIcon sx={{ fontSize: 18, color: "#800000" }} />
                          <Typography variant="body2" fontWeight={600} color="text.secondary">
                            Team Size: {event.teamSize} member{event.teamSize > 1 ? "s" : ""}
                          </Typography>
                        </Box>

                        {event.rulesAndRegulations && (
                          <Box display="flex" alignItems="flex-start" gap={1.2}>
                            <RuleIcon sx={{ fontSize: 18, color: "#800000", mt: 0.3 }} />
                            <Typography
                              variant="body2"
                              fontWeight={500}
                              color="text.secondary"
                              sx={{
                                display: "-webkit-box",
                                WebkitLineClamp: 1,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              Rules: {event.rulesAndRegulations}
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      {/* Action buttons */}
                      <Box display="flex" gap={1.5} pt={1.5} sx={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          color="error"
                          onClick={() => handleDelete(event.id)}
                          startIcon={<DeleteIcon />}
                          sx={{
                            borderRadius: "10px",
                            fontWeight: 700,
                            borderWidth: "1.5px",
                            textTransform: "none",
                            "&:hover": { borderWidth: "1.5px", backgroundColor: "#fef2f2" },
                          }}
                        >
                          Delete
                        </Button>
                        <Button
                          fullWidth
                          variant="contained"
                          onClick={() => handleEdit(event)}
                          startIcon={<EditIcon />}
                          sx={{
                            borderRadius: "10px",
                            fontWeight: 700,
                            textTransform: "none",
                            backgroundColor: "#800000",
                            "&:hover": { backgroundColor: "#5a0000" },
                          }}
                        >
                          Edit
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        )}
      </Container>

      {/* Styled Dialog for Editing */}
      <Dialog
        open={showDialog}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "24px",
            p: 2,
            backgroundColor: "#fff",
            boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
          },
        }}
      >
        {editEvent && (
          <>
            <DialogTitle sx={{ m: 0, p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="h5" fontWeight={800} color="#800000">
                Edit Event details
              </Typography>
              <IconButton onClick={handleClose} sx={{ color: "#475569" }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            
            <DialogContent dividers sx={{ borderBottom: "none" }}>
              <Grid container spacing={2} sx={{ pt: 1 }}>
                <Grid item xs={12}>
                  <TextField
                    label="Event Title"
                    name="title"
                    required
                    fullWidth
                    value={editEvent.title}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Event Description"
                    name="description"
                    required
                    fullWidth
                    multiline
                    rows={3}
                    value={editEvent.description}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Category"
                    name="category"
                    required
                    fullWidth
                    value={editEvent.category}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  >
                    {categories.filter(c => c !== "All").map((cat, i) => (
                      <MenuItem key={i} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Team Size Limit"
                    name="teamSize"
                    required
                    fullWidth
                    value={editEvent.teamSize}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  >
                    <MenuItem value={1}>1 Player (Individual)</MenuItem>
                    <MenuItem value={2}>2 Players</MenuItem>
                    <MenuItem value={4}>4 Players</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Rules & Regulations"
                    name="rulesAndRegulations"
                    fullWidth
                    multiline
                    rows={2}
                    value={editEvent.rulesAndRegulations}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    type="date"
                    label="Event Date"
                    name="date"
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={editEvent.date}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Start Time"
                    name="startTime"
                    required
                    fullWidth
                    value={editEvent.startTime}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="End Time"
                    name="endTime"
                    required
                    fullWidth
                    value={editEvent.endTime}
                    onChange={handleEditChange}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
                  />
                </Grid>

                {/* Banner Banner Preview / Edit Upload */}
                <Grid item xs={12}>
                  <Typography variant="body2" fontWeight={600} color="text.secondary" mb={1}>
                    Update Event Banner Banner
                  </Typography>
                  <Box
                    component="label"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      border: "1.5px dashed rgba(128, 0, 0, 0.2)",
                      borderRadius: "14px",
                      p: 1.5,
                      cursor: "pointer",
                      backgroundColor: "rgba(128, 0, 0, 0.01)",
                      "&:hover": { borderColor: "#800000", backgroundColor: "rgba(128,0,0,0.02)" },
                    }}
                  >
                    <input
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                    />
                    <CloudUploadIcon sx={{ color: "#800000", fontSize: 28 }} />
                    <Typography variant="body2" fontWeight={700} color="#800000">
                      Upload new image file
                    </Typography>
                  </Box>
                  {previewUrl && (
                    <Box mt={1.5} textAlign="center">
                      <img
                        src={previewUrl}
                        alt="Edit preview"
                        style={{
                          maxHeight: "130px",
                          maxWidth: "100%",
                          borderRadius: "10px",
                          objectFit: "cover",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        }}
                      />
                    </Box>
                  )}
                </Grid>

                {/* Registration Closed Toggle */}
                <Grid item xs={12} mt={1}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={editEvent.registrationClosed}
                        onChange={handleEditChange}
                        name="registrationClosed"
                        sx={{
                          color: "#800000",
                          "&.Mui-checked": { color: "#800000" },
                        }}
                      />
                    }
                    label={
                      <Typography variant="body2" fontWeight={700} color="text.primary">
                        Close Registration for this event
                      </Typography>
                    }
                  />
                </Grid>
              </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3, pt: 1.5, gap: 1 }}>
              <Button
                variant="outlined"
                color="error"
                onClick={handleClose}
                sx={{
                  borderRadius: "10px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderWidth: "1.5px",
                  "&:hover": { borderWidth: "1.5px" },
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleUpdate}
                sx={{
                  borderRadius: "10px",
                  fontWeight: 700,
                  textTransform: "none",
                  backgroundColor: "#800000",
                  "&:hover": { backgroundColor: "#5a0000" },
                }}
              >
                Save Changes
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default EventList;
