import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  InputAdornment,
  Paper,
  IconButton,
  Link as MuiLink,
  Snackbar,
  Alert,
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import LoginIcon from "@mui/icons-material/Login";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const Login = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const validate = () => {
    let tempErrors = { email: "", password: "" };
    let isValid = true;

    if (!data.email) {
      tempErrors.email = "Email is required";
      isValid = false;
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(data.email)) {
      tempErrors.email = "Email is not valid";
      isValid = false;
    }

    if (!data.password) {
      tempErrors.password = "Password is required";
      isValid = false;
    } else if (data.password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleTogglePassword = () => setShowPassword((prev) => !prev);

  const handleCloseSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenSnackbar(false);
  };

const onSubmitHandler = async (e) => {
  e.preventDefault();
  if (!validate()) return;

  try {
    const response = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const responseData = await response.json(); // Parse JSON

    if (response.ok) {
      // ✅ Check role
      if (responseData.role === "ADMIN") {
        localStorage.setItem("jwtToken", JSON.stringify(responseData)); // Save token
        setSnackbarMessage("Login successful!");
        setSnackbarSeverity("success");
        setOpenSnackbar(true);
        navigate("/events"); // redirect to home
      } else {
        setSnackbarMessage("Invalid credentials or not a Admin");
        setSnackbarSeverity("error");
        setOpenSnackbar(true);
      }
    } else {
      setSnackbarMessage(responseData || "Login failed. Please try again.");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  } catch (error) {
    console.error("Error during login:", error);
    setSnackbarMessage("An error occurred during login. Please try again later.");
    setSnackbarSeverity("error");
    setOpenSnackbar(true);
  }
};
  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #fdf8f8 0%, #f1f5f9 100%)",
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
        py: 6,
      }}
    >
      <Container maxWidth="sm">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: "24px",
              width: "100%",
              backgroundColor: "rgba(255, 255, 255, 0.85)",
              border: "1px solid rgba(128, 0, 0, 0.08)",
              boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.02)",
              backdropFilter: "blur(20px)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Visual background accents */}
            <Box
              sx={{
                position: "absolute",
                top: -50,
                right: -50,
                width: 150,
                height: 150,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(128, 0, 0, 0.05) 0%, rgba(255,255,255,0) 70%)",
                pointerEvents: "none",
              }}
            />

            <Box textAlign="center" mb={4}>
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                style={{
                  display: "inline-flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "72px",
                  height: "72px",
                  borderRadius: "20px",
                  backgroundColor: "#fff5f5",
                  border: "1px solid rgba(128, 0, 0, 0.1)",
                  boxShadow: "0 8px 16px -4px rgba(128, 0, 0, 0.1)",
                  marginBottom: "16px",
                }}
              >
                <Typography variant="h3" style={{ fontSize: "2rem", lineHeight: 1 }}>
                  🏫
                </Typography>
              </motion.div>

              <Typography variant="h4" fontWeight={800} color="#800000" sx={{ letterSpacing: "-0.5px", mb: 1 }}>
                SKCET Event Portal
              </Typography>
              <Typography variant="body1" fontWeight={500} color="text.secondary">
                Administrative Control Panel
              </Typography>
            </Box>

            <Box component="form" noValidate onSubmit={onSubmitHandler}>
              <TextField
                label="Email Address"
                variant="outlined"
                type="email"
                name="email"
                fullWidth
                margin="normal"
                required
                value={data.email}
                onChange={onChangeHandler}
                error={!!errors.email}
                helperText={errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: "#800000", opacity: 0.8 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "14px",
                    backgroundColor: "rgba(255, 255, 255, 0.6)",
                    "&:hover fieldset": { borderColor: "rgba(128, 0, 0, 0.3)" },
                  },
                }}
              />

              <TextField
                label="Password"
                variant="outlined"
                type={showPassword ? "text" : "password"}
                name="password"
                fullWidth
                margin="normal"
                required
                value={data.password}
                onChange={onChangeHandler}
                error={!!errors.password}
                helperText={errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: "#800000", opacity: 0.8 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleTogglePassword} edge="end">
                        {showPassword ? <VisibilityOff sx={{ color: "#475569" }} /> : <Visibility sx={{ color: "#475569" }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "14px",
                    backgroundColor: "rgba(255, 255, 255, 0.6)",
                    "&:hover fieldset": { borderColor: "rgba(128, 0, 0, 0.3)" },
                  },
                }}
              />

              <Box textAlign="right" mt={1.5} mb={2}>
                <MuiLink
                  component={Link}
                  to="/forgot-password"
                  sx={{
                    color: "#800000",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    textDecoration: "none",
                    "&:hover": {
                      color: "#5a0000",
                      textDecoration: "underline",
                    },
                  }}
                >
                  Forgot Password?
                </MuiLink>
              </Box>

              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{
                    mt: 1,
                    py: 1.6,
                    borderRadius: "14px",
                    fontWeight: 700,
                    fontSize: "1rem",
                    textTransform: "none",
                    backgroundColor: "#800000",
                    boxShadow: "0 10px 20px -6px rgba(128, 0, 0, 0.3)",
                    "&:hover": {
                      backgroundColor: "#5a0000",
                      boxShadow: "0 12px 24px -6px rgba(128, 0, 0, 0.4)",
                    },
                  }}
                  startIcon={<LoginIcon />}
                >
                  Sign In
                </Button>
              </motion.div>
            </Box>
          </Paper>
        </motion.div>
      </Container>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          variant="filled"
          sx={{ width: "100%", borderRadius: "12px", fontWeight: 600 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;