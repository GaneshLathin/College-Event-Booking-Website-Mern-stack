import React, { useEffect, useState } from "react";
import API from "../api";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";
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
  Card,
  CardContent,
  Chip,
  Avatar,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import GroupIcon from "@mui/icons-material/Group";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CallIcon from "@mui/icons-material/Call";
import BadgeIcon from "@mui/icons-material/Badge";

const RegisteredEvents = () => {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get("/api/registrations/all-registered-events")
      .then((res) => setRegistrations(res.data))
      .catch(() => console.error("Failed to load registrations. Check backend connection."));
  }, []);

  // ✅ Unique event names
  const eventNames = [...new Set(registrations.map((reg) => reg.eventName))];

  // ✅ Filter logic
  const filtered = registrations.filter((reg) => {
    const searchLower = search.toLowerCase();
    const matchesSearch =
      reg.eventName.toLowerCase().includes(searchLower) ||
      reg.teamMemberNames.some((name) =>
        name.toLowerCase().includes(searchLower)
      );

    const matchesEvent =
      selectedEvent === "" || reg.eventName === selectedEvent;

    return matchesSearch && matchesEvent;
  });

  // KPI calculations
  const totalTeams = filtered.length;
  const uniqueEvents = [...new Set(filtered.map((reg) => reg.eventName))].length;
  const totalStudents = filtered.reduce((acc, curr) => acc + (curr.teamMemberNames?.length || 0), 0);

  // 🔄 Format for export
  const formatData = (data) =>
    data.map((reg) => ({
      Event: reg.eventName,
      "Leader Email": reg.leaderEmail,
      "Team Members": reg.teamMemberNames.join(", "),
      Phones: reg.teamMemberPhones.join(", "),
    }));

  // 📤 Export Excel
  const exportToExcel = (data, filename) => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(formatData(data));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Registered Events");

      worksheet["!cols"] = [
        { wch: 25 }, // Event
        { wch: 30 }, // Leader Email
        { wch: 45 }, // Team Members
        { wch: 25 }, // Phones
      ];

      XLSX.writeFile(workbook, filename);
      toast.success("Excel sheet downloaded successfully!");
    } catch (e) {
      toast.error("Excel download failed.");
    }
  };

  // 📤 Export PDF
  const exportToPDF = (data, filename) => {
    try {
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(128, 0, 0);
      doc.text("SKCET Campus Event Registration Report", 14, 15);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 21);

      const tableColumn = ["Event Name", "Leader Email", "Team Members Registered", "Contact Phone Numbers"];
      const tableRows = data.map((reg) => [
        reg.eventName,
        reg.leaderEmail,
        reg.teamMemberNames.join(", "),
        reg.teamMemberPhones.join(", "),
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 26,
        styles: { halign: "left", valign: "middle", font: "Helvetica", fontSize: 9 },
        headStyles: { fillColor: [128, 0, 0], textColor: [255, 255, 255], fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { cellWidth: 60 },
          1: { cellWidth: 60 },
          2: { cellWidth: 100 },
          3: { cellWidth: 50 },
        },
      });

      doc.save(filename);
      toast.success("PDF report downloaded successfully!");
    } catch (e) {
      console.error(e);
      toast.error("PDF download failed.");
    }
  };

  // 📧 Send Email to Event Users
  const sendEmailToEventUsers = () => {
    if (!selectedEvent) {
      toast.error("Please select a target Event category first.");
      return;
    }
    if (!emailMessage.trim()) {
      toast.error("Please enter your message body.");
      return;
    }

    setLoading(true);

    API.post("/api/admin/events/send-message", {
      eventName: selectedEvent,
      subject: emailSubject || `Update for ${selectedEvent}`,
      messageBody: emailMessage,
    })
      .then((res) => {
        toast.success(res.data || "Emails broadcasted successfully!");
        setEmailSubject("");
        setEmailMessage("");
      })
      .catch((err) => {
        toast.error(
          err.response?.data || "Failed to send emails. Check configuration."
        );
      })
      .finally(() => setLoading(false));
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
      <Container maxWidth="lg">
        {/* Header */}
        <Box mb={4}>
          <Typography
            variant="h4"
            fontWeight={800}
            color="#800000"
            sx={{ letterSpacing: "-0.5px", mb: 0.5 }}
          >
            Registered Teams Console
          </Typography>
          <Typography variant="body1" color="text.secondary" fontWeight={500}>
            Track entries, analyze metrics, export data sheets, and broadcast email notifications
          </Typography>
        </Box>

        {/* KPI metrics tiles */}
        <Grid container spacing={3} mb={4}>
          {/* Total Registrations */}
          <Grid item xs={12} sm={4}>
            <Card
              sx={{
                borderRadius: "20px",
                border: "1px solid rgba(128, 0, 0, 0.06)",
                boxShadow: "0 10px 25px -10px rgba(0,0,0,0.03)",
                backgroundColor: "#fff",
              }}
            >
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3, gap: 2.5 }}>
                <Box
                  sx={{
                    width: 54,
                    height: 54,
                    borderRadius: "14px",
                    backgroundColor: "#fff5f5",
                    border: "1px solid rgba(128,0,0,0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <GroupIcon sx={{ color: "#800000", fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={800} color="#800000">
                    {totalTeams}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">
                    Total Teams
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Unique Active Events */}
          <Grid item xs={12} sm={4}>
            <Card
              sx={{
                borderRadius: "20px",
                border: "1px solid rgba(128, 0, 0, 0.06)",
                boxShadow: "0 10px 25px -10px rgba(0,0,0,0.03)",
                backgroundColor: "#fff",
              }}
            >
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3, gap: 2.5 }}>
                <Box
                  sx={{
                    width: 54,
                    height: 54,
                    borderRadius: "14px",
                    backgroundColor: "#fffdf5",
                    border: "1px solid rgba(217, 119, 6, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <EventAvailableIcon sx={{ color: "#d97706", fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={800} color="#d97706">
                    {uniqueEvents}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">
                    Active Categories
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Total Participants */}
          <Grid item xs={12} sm={4}>
            <Card
              sx={{
                borderRadius: "20px",
                border: "1px solid rgba(128, 0, 0, 0.06)",
                boxShadow: "0 10px 25px -10px rgba(0,0,0,0.03)",
                backgroundColor: "#fff",
              }}
            >
              <CardContent sx={{ display: "flex", alignItems: "center", p: 3, gap: 2.5 }}>
                <Box
                  sx={{
                    width: 54,
                    height: 54,
                    borderRadius: "14px",
                    backgroundColor: "#f5fbf8",
                    border: "1px solid rgba(22, 163, 74, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <PeopleAltIcon sx={{ color: "#16a34a", fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={800} color="#16a34a">
                    {totalStudents}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">
                    Total Students
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={4}>
          {/* Left panel: Filters, Search, Exports, and Results */}
          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                border: "1px solid rgba(128, 0, 0, 0.08)",
                boxShadow: "0 10px 30px -10px rgba(0,0,0,0.04)",
                mb: 3,
              }}
            >
              <Typography variant="h6" fontWeight={800} color="#800000" mb={2}>
                Search and Filter controls
              </Typography>
              
              <Grid container spacing={2}>
                {/* Search */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    placeholder="Search by event or member..."
                    fullWidth
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: "#800000" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px", backgroundColor: "#fff" } }}
                  />
                </Grid>

                {/* Event Select Dropdown */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    value={selectedEvent}
                    onChange={(e) => setSelectedEvent(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FilterListIcon sx={{ color: "#800000", mr: 0.5 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px", backgroundColor: "#fff" } }}
                  >
                    <MenuItem value="">All Events</MenuItem>
                    {eventNames.map((name, idx) => (
                      <MenuItem key={idx} value={name}>
                        {name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            </Paper>

            {/* Export options box */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                border: "1px solid rgba(128, 0, 0, 0.08)",
                boxShadow: "0 10px 30px -10px rgba(0,0,0,0.04)",
                mb: 3,
              }}
            >
              <Typography variant="h6" fontWeight={800} color="#800000" mb={1.5}>
                Export Options
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      color="success"
                      startIcon={<FileDownloadIcon />}
                      onClick={() => exportToExcel(filtered, "Filtered_RegisteredEvents.xlsx")}
                      sx={{ borderRadius: "10px", py: 1.2, textTransform: "none", fontWeight: 700, backgroundColor: "#16a34a" }}
                    >
                      Filtered Excel
                    </Button>
                  </motion.div>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      color="error"
                      startIcon={<PictureAsPdfIcon />}
                      onClick={() => exportToPDF(filtered, "Filtered_RegisteredEvents.pdf")}
                      sx={{ borderRadius: "10px", py: 1.2, textTransform: "none", fontWeight: 700, backgroundColor: "#ef4444" }}
                    >
                      Filtered PDF
                    </Button>
                  </motion.div>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="success"
                      startIcon={<FileDownloadIcon />}
                      onClick={() => exportToExcel(registrations, "All_RegisteredEvents.xlsx")}
                      sx={{ borderRadius: "10px", py: 1.2, textTransform: "none", fontWeight: 700, borderWidth: "1.5px", color: "#16a34a", borderColor: "#16a34a", "&:hover": { borderWidth: "1.5px" } }}
                    >
                      All Excel
                    </Button>
                  </motion.div>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      startIcon={<PictureAsPdfIcon />}
                      onClick={() => exportToPDF(registrations, "All_RegisteredEvents.pdf")}
                      sx={{ borderRadius: "10px", py: 1.2, textTransform: "none", fontWeight: 700, borderWidth: "1.5px", color: "#ef4444", borderColor: "#ef4444", "&:hover": { borderWidth: "1.5px" } }}
                    >
                      All PDF
                    </Button>
                  </motion.div>
                </Grid>
              </Grid>
            </Paper>

            {/* Results Row Card List */}
            <Typography variant="h6" fontWeight={800} color="#800000" mb={2}>
              Filtered Submissions ({filtered.length})
            </Typography>

            <AnimatePresence>
              {filtered.length === 0 ? (
                <Paper
                  sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: "20px",
                    backgroundColor: "rgba(255,255,255,0.7)",
                    border: "1px dashed rgba(128,0,0,0.15)",
                  }}
                >
                  <Typography variant="body1" fontWeight={700} color="text.secondary">
                    No matching registration entries found.
                  </Typography>
                </Paper>
              ) : (
                filtered.map((reg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card
                      sx={{
                        mb: 2.5,
                        borderRadius: "20px",
                        border: "1px solid rgba(128,0,0,0.05)",
                        boxShadow: "0 8px 20px -8px rgba(0,0,0,0.03)",
                        backgroundColor: "#fff",
                        overflow: "hidden",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 12px 25px -8px rgba(128,0,0,0.06)",
                        },
                      }}
                    >
                      {/* Card Glowing Indicator */}
                      <Box sx={{ height: "4px", backgroundColor: "#800000" }} />
                      
                      <CardContent sx={{ p: 3 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2} gap={2}>
                          <Typography variant="h6" fontWeight={800} color="#800000">
                            {reg.eventName}
                          </Typography>
                          <Chip
                            icon={<BadgeIcon sx={{ fontSize: "1rem !important" }} />}
                            label="Team Entry"
                            sx={{ fontWeight: 700, backgroundColor: "#fff5f5", color: "#800000", border: "1px solid rgba(128,0,0,0.08)" }}
                          />
                        </Box>

                        {/* Leader block */}
                        <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                          <Avatar sx={{ bgcolor: "#800000", width: 34, height: 34, fontSize: "0.9rem", fontWeight: "bold" }}>
                            {reg.leaderEmail.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={700} color="text.primary">
                              {reg.leaderEmail}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" fontWeight={500}>
                              Team Leader / Submitter
                            </Typography>
                          </Box>
                        </Box>

                        {/* Members badging list */}
                        <Box mb={2}>
                          <Typography variant="body2" fontWeight={700} color="text.secondary" mb={1}>
                            Team Members
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {reg.teamMemberNames.map((name, i) => (
                              <Chip
                                key={i}
                                label={name}
                                size="small"
                                sx={{
                                  borderRadius: "8px",
                                  fontWeight: 600,
                                  backgroundColor: "#f1f5f9",
                                  color: "#334155",
                                }}
                              />
                            ))}
                          </Box>
                        </Box>

                        {/* Phones list */}
                        <Box>
                          <Typography variant="body2" fontWeight={700} color="text.secondary" mb={1}>
                            Contact Details
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {reg.teamMemberPhones.map((phone, i) => (
                              <Chip
                                key={i}
                                icon={<CallIcon sx={{ fontSize: "0.9rem !important" }} />}
                                label={phone}
                                size="small"
                                variant="outlined"
                                onClick={() => window.open(`tel:${phone}`)}
                                sx={{
                                  borderRadius: "8px",
                                  fontWeight: 600,
                                  color: "#475569",
                                  borderColor: "rgba(0,0,0,0.1)",
                                  cursor: "pointer",
                                  "&:hover": { backgroundColor: "#f8fafc" },
                                }}
                              />
                            ))}
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </Grid>

          {/* Right panel: Broadcast Email Console */}
          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                border: "1px solid rgba(128, 0, 0, 0.08)",
                boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.04)",
                position: "sticky",
                top: "100px",
              }}
            >
              <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                    backgroundColor: "#fff5f5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid rgba(128,0,0,0.1)",
                  }}
                >
                  <MailOutlineIcon sx={{ color: "#800000" }} />
                </Box>
                <Typography variant="h5" fontWeight={800} color="#800000">
                  Email Broadcaster
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" fontWeight={500} mb={3}>
                Broadcast real-time announcements, time shifts, and updates directly to all registered students of a specific event category.
              </Typography>

              {/* Event selection */}
              <Typography variant="body2" fontWeight={700} color="text.secondary" mb={1} ml={0.5}>
                Target Event *
              </Typography>
              <TextField
                select
                fullWidth
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                sx={{ mb: 2.5, "& .MuiOutlinedInput-root": { borderRadius: "12px", backgroundColor: "#fff" } }}
              >
                <MenuItem value="">-- Select Event --</MenuItem>
                {eventNames.map((name, idx) => (
                  <MenuItem key={idx} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Email subject */}
              <Typography variant="body2" fontWeight={700} color="text.secondary" mb={1} ml={0.5}>
                Email Subject
              </Typography>
              <TextField
                placeholder="e.g. Venue Change Announcement for Gaming Event"
                fullWidth
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                sx={{ mb: 2.5, "& .MuiOutlinedInput-root": { borderRadius: "12px", backgroundColor: "#fff" } }}
              />

              {/* Email Message */}
              <Typography variant="body2" fontWeight={700} color="text.secondary" mb={1} ml={0.5}>
                Announcements Body *
              </Typography>
              <TextField
                placeholder="Dear students, this is to inform you that..."
                fullWidth
                multiline
                rows={6}
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                sx={{ mb: 3.5, "& .MuiOutlinedInput-root": { borderRadius: "12px", backgroundColor: "#fff" } }}
              />

              {/* Action Button */}
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  onClick={sendEmailToEventUsers}
                  sx={{
                    py: 1.6,
                    borderRadius: "12px",
                    backgroundColor: "#800000",
                    fontWeight: 700,
                    textTransform: "none",
                    boxShadow: "0 10px 20px -6px rgba(128, 0, 0, 0.3)",
                    "&:hover": {
                      backgroundColor: "#5a0000",
                      boxShadow: "0 12px 24px -6px rgba(128, 0, 0, 0.4)",
                    },
                  }}
                >
                  {loading ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <CircularProgress size={20} sx={{ color: "#fff" }} />
                      <Typography variant="body2" fontWeight={700}>Broadcasting Messages...</Typography>
                    </Box>
                  ) : (
                    "Send Bulk Notification"
                  )}
                </Button>
              </motion.div>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default RegisteredEvents;
