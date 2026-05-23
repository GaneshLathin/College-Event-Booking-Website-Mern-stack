import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Box, Button, Container, Typography, Avatar, IconButton, Drawer, List, ListItem, ListItemText } from "@mui/material";
import { motion } from "framer-motion";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const tokenData = localStorage.getItem("jwtToken");
  const [mobileOpen, setMobileOpen] = useState(false);

  let userEmail = "Admin";
  if (tokenData) {
    try {
      const parsed = JSON.parse(tokenData);
      userEmail = parsed.email || "Admin";
    } catch (e) {
      console.error(e);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    navigate("/");
  };

  const navLinks = [
    { label: "Add Event", path: "/add" },
    { label: "All Events", path: "/events" },
    { label: "Registered Teams", path: "/registered-events" },
  ];

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1100,
        width: "100%",
        backgroundColor: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(128, 0, 0, 0.08)",
        boxShadow: "0 4px 20px -10px rgba(0, 0, 0, 0.03)",
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "76px",
          }}
        >
          {/* Logo Section */}
          <Box
            component={Link}
            to={tokenData ? "/events" : "/"}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              textDecoration: "none",
              color: "#800000",
            }}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: "12px",
                backgroundColor: "#fff5f5",
                border: "1px solid rgba(128, 0, 0, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 10px rgba(128, 0, 0, 0.08)",
              }}
            >
              <AdminPanelSettingsIcon sx={{ color: "#800000" }} />
            </Box>
            <Typography
              variant="h6"
              fontWeight={800}
              sx={{
                letterSpacing: "-0.5px",
                fontSize: { xs: "1.1rem", sm: "1.3rem" },
                background: "linear-gradient(90deg, #800000 0%, #c0392b 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SKCET Events
            </Typography>
          </Box>

          {/* Desktop Navigation Links */}
          {tokenData && (
            <Box
              component="nav"
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: 4,
              }}
            >
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Box
                    key={link.path}
                    component={Link}
                    to={link.path}
                    sx={{
                      position: "relative",
                      textDecoration: "none",
                      color: isActive ? "#800000" : "#475569",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "0.95rem",
                      py: 1,
                      transition: "color 0.2s ease",
                      "&:hover": {
                        color: "#800000",
                      },
                    }}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeUnderline"
                        style={{
                          position: "absolute",
                          bottom: -2,
                          left: 0,
                          right: 0,
                          height: "3px",
                          borderRadius: "4px",
                          backgroundColor: "#800000",
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Box>
                );
              })}
            </Box>
          )}

          {/* Action Area / Profile / Logout */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {tokenData ? (
              <>
                <Box
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    alignItems: "center",
                    gap: 1.5,
                    px: 1.5,
                    py: 0.8,
                    borderRadius: "30px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid rgba(0,0,0,0.04)",
                  }}
                >
                  <Avatar
                    sx={{
                      width: 28,
                      height: 28,
                      bgcolor: "#800000",
                      fontSize: "0.85rem",
                      fontWeight: "bold",
                    }}
                  >
                    {userEmail.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">
                    {userEmail.split("@")[0]}
                  </Typography>
                </Box>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    onClick={handleLogout}
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<LogoutIcon />}
                    sx={{
                      borderRadius: "12px",
                      textTransform: "none",
                      fontWeight: 700,
                      borderWidth: "1.5px",
                      borderColor: "rgba(239, 68, 68, 0.2)",
                      color: "#ef4444",
                      px: 2,
                      py: 0.8,
                      "&:hover": {
                        borderWidth: "1.5px",
                        backgroundColor: "#fef2f2",
                        borderColor: "#ef4444",
                      },
                    }}
                  >
                    Logout
                  </Button>
                </motion.div>

                {/* Mobile Menu Icon */}
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  edge="start"
                  onClick={handleDrawerToggle}
                  sx={{ display: { md: "none" }, color: "#800000" }}
                >
                  <MenuIcon />
                </IconButton>
              </>
            ) : (
              <Box
                component={Link}
                to="/"
                sx={{
                  textDecoration: "none",
                  color: "#800000",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Login
              </Box>
            )}
          </Box>
        </Box>
      </Container>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: {
            width: 280,
            borderTopLeftRadius: "20px",
            borderBottomLeftRadius: "20px",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            p: 2,
          },
        }}
      >
        <Box sx={{ textAlign: "center", my: 2 }}>
          <Typography variant="h6" fontWeight={800} color="#800000" sx={{ mb: 2 }}>
            Navigation Menu
          </Typography>
          <List>
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <ListItem
                  button
                  key={link.path}
                  component={Link}
                  to={link.path}
                  onClick={handleDrawerToggle}
                  sx={{
                    borderRadius: "12px",
                    mb: 1,
                    backgroundColor: isActive ? "#fff5f5" : "transparent",
                    color: isActive ? "#800000" : "#475569",
                    "&:hover": {
                      backgroundColor: "rgba(128, 0, 0, 0.05)",
                    },
                  }}
                >
                  <ListItemText
                    primary={link.label}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 700 : 500,
                    }}
                  />
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>
    </Box>
  );
};

export default Navbar;
