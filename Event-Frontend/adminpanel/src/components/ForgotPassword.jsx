import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  Container,
  Paper,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      // Call standard MERN auth endpoint
      const response = await axios.post("http://localhost:8080/api/auth/forgot-password", { email });
      setMessage(response.data || "OTP sent successfully!");
      setIsError(false);
      
      // Navigate to reset password page
      setTimeout(() => {
        navigate("/reset-password", { state: { email } });
      }, 1500);
    } catch (error) {
      console.error("Forgot password error:", error);
      setMessage(error.response?.data || "Failed to send OTP. Please try again.");
      setIsError(true);
    } finally {
      setLoading(false);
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
                  🔐
                </Typography>
              </motion.div>

              <Typography variant="h4" fontWeight={800} color="#800000" sx={{ letterSpacing: "-0.5px", mb: 1 }}>
                Forgot Password
              </Typography>
              <Typography variant="body1" fontWeight={500} color="text.secondary">
                Enter your email to receive a password reset OTP
              </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              <TextField
                label="Email address"
                type="email"
                fullWidth
                margin="normal"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "14px",
                    backgroundColor: "rgba(255, 255, 255, 0.6)",
                    "&:hover fieldset": { borderColor: "rgba(128, 0, 0, 0.3)" },
                  },
                }}
              />
              
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  sx={{
                    mt: 3,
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
                >
                  {loading ? (
                    <CircularProgress size={24} sx={{ color: "#fff" }} />
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              </motion.div>
            </form>

            {message && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Alert
                  severity={isError ? "error" : "success"}
                  variant="filled"
                  sx={{ mt: 3, borderRadius: "12px", fontWeight: 600 }}
                >
                  {message}
                </Alert>
              </motion.div>
            )}

            <Typography align="center" sx={{ mt: 4, fontWeight: 500 }} variant="body2" color="text.secondary">
              Remember your password?{" "}
              <Link to="/" style={{ color: "#800000", fontWeight: 700, textDecoration: "none" }}>
                Login here
              </Link>
            </Typography>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
