import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User, { type UserRole, type UserLanguage } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import {
  isMaintenanceModeActive,
  isDeveloperBypassed,
  createSignedBypassToken,
  COOKIE_NAME_1,
  COOKIE_NAME_2,
} from "../middleware/maintenanceGuard.js";

/**
 * Register a new user
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Maintenance Mode Barrier: Block new registrations during maintenance
    if (isMaintenanceModeActive()) {
      res.status(503).json({
        success: false,
        status: 503,
        code: "MAINTENANCE_ACTIVE",
        error: "Service Unavailable",
        message: "New user registration is temporarily suspended during system maintenance.",
      });
      return;
    }

    const { name, email, password, preferredLanguage } = req.body as {
      name: string;
      email: string;
      password: string;
      preferredLanguage?: UserLanguage;
    };

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError("An account with this email already exists", 409));
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Strict Security Protocol: Public registration ALWAYS creates standard customer accounts.
    // Administrative, supervisor, and agent accounts must be created through protected admin provisioning.
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "customer",
      preferredLanguage: preferredLanguage || "en",
      status: "active",
      isVerified: false,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user and issue JWT token
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return next(AppError.unauthorized("Invalid email or password"));
    }

    if (user.status === "suspended") {
      return next(AppError.forbidden("Your account has been suspended. Please contact support."));
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return next(AppError.unauthorized("Invalid email or password"));
    }

    // Maintenance Mode Barrier: Standard staff and customers are restricted during maintenance.
    // Only SuperAdmin or authorized developers can log in.
    const isDev = isDeveloperBypassed(req);
    if (isMaintenanceModeActive() && user.role !== "superadmin" && !isDev) {
      res.status(503).json({
        success: false,
        status: 503,
        code: "MAINTENANCE_ACTIVE",
        error: "Service Unavailable",
        message: "ShopEase is currently under scheduled maintenance. Storefront, agent CRM, and admin consoles are restricted. Please visit the SuperAdmin control center to manage system status.",
      });
      return;
    }

    // SuperAdmin & Developer Bypass Cookies (ensures session immunity without leaking master key)
    if (user.role === "superadmin" || isDev) {
      const signedBypassToken = createSignedBypassToken();
      const isSecureEnv = process.env.NODE_ENV === "production" || req.secure || req.headers["x-forwarded-proto"] === "https";
      const cookieOptions = isSecureEnv
        ? "Path=/; Max-Age=28800; HttpOnly; SameSite=None; Secure"
        : "Path=/; Max-Age=28800; HttpOnly; SameSite=Lax";
      res.setHeader("Set-Cookie", [
        `${COOKIE_NAME_1}=${encodeURIComponent(signedBypassToken)}; ${cookieOptions}`,
        `${COOKIE_NAME_2}=${encodeURIComponent(signedBypassToken)}; ${cookieOptions}`,
      ]);
    }

    const token = jwt.sign(
      {
        sub: user._id.toString(),
        role: user.role,
        name: user.name,
      },
      env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get currently authenticated user details
 */
export const getMe = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.id);

    if (!user) {
      return next(AppError.notFound("User not found"));
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout
 */
export const logout = async (
  _req: Request,
  res: Response
): Promise<void> => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

/**
 * Request Password Reset (Forgot Password)
 */
export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const email = (req.body?.email || "").toLowerCase().trim();
    if (!email) {
      return next(AppError.badRequest("Please provide your registered email address"));
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Anti-enumeration: return friendly success response
      res.status(200).json({
        success: true,
        message: "If an account with that email exists, password reset instructions have been generated.",
      });
      return;
    }

    // Generate 6-digit numeric verification code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedCode = await bcrypt.hash(resetCode, 10);

    user.resetPasswordToken = hashedCode;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes validity
    await user.save({ validateBeforeSave: false });

    console.log(`🔑 [PasswordReset] Generated 6-digit reset code for ${email}: ${resetCode} (Valid 15m)`);

    res.status(200).json({
      success: true,
      message: "Password reset code generated. Enter the 6-digit code and your new password to complete reset.",
      resetCode: resetCode, // Available for development/testing convenience
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Confirm and Reset Password
 */
export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const email = (req.body?.email || "").toLowerCase().trim();
    const code = (req.body?.code || req.body?.resetCode || "").trim();
    const newPassword = req.body?.newPassword || req.body?.password;

    if (!email || !code || !newPassword) {
      return next(AppError.badRequest("Email, reset code, and new password are required"));
    }

    if (newPassword.length < 8) {
      return next(AppError.badRequest("New password must be at least 8 characters long"));
    }

    const user = await User.findOne({
      email,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!user || !user.resetPasswordToken) {
      return next(AppError.badRequest("Password reset code is invalid or has expired. Please request a new code."));
    }

    const isMatch = await bcrypt.compare(code, user.resetPasswordToken);
    if (!isMatch) {
      return next(AppError.badRequest("Invalid reset code. Please verify the 6-digit code and try again."));
    }

    // Set new password
    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    console.log(`✅ [PasswordReset] Password updated successfully for user ${email}`);

    res.status(200).json({
      success: true,
      message: "Password reset successful! You can now sign in with your new password.",
    });
  } catch (error) {
    next(error);
  }
};
