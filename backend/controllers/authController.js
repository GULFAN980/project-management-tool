const db = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER USER
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    db.get(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail],
      async (err, existingUser) => {
        if (err) {
          console.error("Check user error:", err.message);
          return res.status(500).json({
            success: false,
            message: "Database error"
          });
        }

        if (existingUser) {
          return res.status(409).json({
            success: false,
            message: "User already exists with this email"
          });
        }

        try {
          const hashedPassword = await bcrypt.hash(password, 10);

          db.run(
            `INSERT INTO users (name, email, password)
             VALUES (?, ?, ?)`,
            [name.trim(), normalizedEmail, hashedPassword],
            function (err) {
              if (err) {
                console.error("Register error:", err.message);
                return res.status(500).json({
                  success: false,
                  message: "Failed to create user"
                });
              }

              return res.status(201).json({
                success: true,
                message: "User registered successfully",
                user: {
                  id: this.lastID,
                  name: name.trim(),
                  email: normalizedEmail
                }
              });
            }
          );
        } catch (error) {
          console.error("Password hash error:", error.message);
          return res.status(500).json({
            success: false,
            message: "Password processing failed"
          });
        }
      }
    );
  } catch (error) {
    console.error("Register server error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// LOGIN USER
const login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    db.get(
      "SELECT * FROM users WHERE email = ?",
      [normalizedEmail],
      async (err, user) => {
        if (err) {
          console.error("Login database error:", err.message);
          return res.status(500).json({
            success: false,
            message: "Database error"
          });
        }

        if (!user) {
          return res.status(401).json({
            success: false,
            message: "Invalid email or password"
          });
        }

        try {
          const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
          );

          if (!isPasswordCorrect) {
            return res.status(401).json({
              success: false,
              message: "Invalid email or password"
            });
          }

          const token = jwt.sign(
            {
              id: user.id,
              email: user.email
            },
            process.env.JWT_SECRET,
            {
              expiresIn: "7d"
            }
          );

          return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
              id: user.id,
              name: user.name,
              email: user.email
            }
          });
        } catch (error) {
          console.error("Login processing error:", error.message);
          return res.status(500).json({
            success: false,
            message: "Login failed"
          });
        }
      }
    );
  } catch (error) {
    console.error("Login server error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

module.exports = {
  register,
  login
};