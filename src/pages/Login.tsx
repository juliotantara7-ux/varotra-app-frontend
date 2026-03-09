import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";

import { loginUser } from "../features/auth/authSlice";

import {
  Container,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Paper,
} from "@mui/material";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [apiEmail, setApiEmail] = useState("");
  const [apiPassword, setApiPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await dispatch(
        loginUser({ email: apiEmail, password: apiPassword })
      ).unwrap();

      navigate("/home"); // ✅ redirection après succès
    } catch (err) {
      console.log("Erreur login :", err);
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        mt: 10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 5,
          borderRadius: 4,
          background: "linear-gradient(135deg, #1f1f2e, #2c3e50)",
          color: "#fff",
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          align="center"
          sx={{ color: "#f1c40f", fontWeight: "bold" }}
        >
          🔐 Connexion
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            value={apiEmail}
            onChange={(e) => setApiEmail(e.target.value)}
            InputProps={{
              style: { color: "#fff" },
            }}
            InputLabelProps={{
              style: { color: "#bbb" },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "#555" },
                "&:hover fieldset": { borderColor: "#f1c40f" },
                "&.Mui-focused fieldset": { borderColor: "#f1c40f" },
              },
            }}
          />

          <TextField
            label="Mot de passe"
            type="password"
            fullWidth
            margin="normal"
            value={apiPassword}
            onChange={(e) => setApiPassword(e.target.value)}
            InputProps={{
              style: { color: "#fff" },
            }}
            InputLabelProps={{
              style: { color: "#bbb" },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "#555" },
                "&:hover fieldset": { borderColor: "#f1c40f" },
                "&.Mui-focused fieldset": { borderColor: "#f1c40f" },
              },
            }}
          />

          {error && (
            <Typography color="error" sx={{ mt: 1, textAlign: "center" }}>
              {error}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{
              mt: 3,
              backgroundColor: "#27ae60",
              "&:hover": { backgroundColor: "#219150" },
              fontWeight: "bold",
              borderRadius: 3,
              py: 1.5,
            }}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ color: "#fff" }} />
            ) : (
              "Se connecter"
            )}
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default Login;
