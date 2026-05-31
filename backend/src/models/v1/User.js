const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { ROLE_VALUES, USER_ROLES } = require("../../config/roles");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    refreshToken: {
      type: String,
      default: null,
      select: false,
    },
    emailVerificationOtp: {
      type: String,
      default: null,
      select: false,
    },
    emailVerificationOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    passwordResetOtp: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    emailChangeOtp: {
      type: String,
      default: null,
      select: false,
    },
    emailChangeOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    pendingEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      select: false,
    },
    phoneChangeOtp: {
      type: String,
      default: null,
      select: false,
    },
    phoneChangeOtpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    pendingPhone: {
      type: String,
      trim: true,
      default: "",
      select: false,
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    nidImage: {
      type: String,
      trim: true,
      default: "",
    },
    accessLevel: {
      type: String,
      trim: true,
      default: "",
    },
    accessSections: {
      type: [String],
      default: [],
    },
    pendingProfileUpdate: {
      name: {
        type: String,
        trim: true,
        default: "",
        select: false,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: "",
        select: false,
      },
      phone: {
        type: String,
        trim: true,
        default: "",
        select: false,
      },
      address: {
        type: String,
        trim: true,
        default: "",
        select: false,
      },
    },
    role: {
      type: String,
      enum: ROLE_VALUES,
      default: USER_ROLES.USER,
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.compareEmailVerificationOtp = async function compareEmailVerificationOtp(otp) {
  if (!this.emailVerificationOtp) {
    return false;
  }

  return bcrypt.compare(otp, this.emailVerificationOtp);
};

userSchema.methods.comparePasswordResetOtp = async function comparePasswordResetOtp(otp) {
  if (!this.passwordResetOtp) {
    return false;
  }

  return bcrypt.compare(otp, this.passwordResetOtp);
};

userSchema.methods.compareEmailChangeOtp = async function compareEmailChangeOtp(otp) {
  if (!this.emailChangeOtp) {
    return false;
  }

  return bcrypt.compare(otp, this.emailChangeOtp);
};

userSchema.methods.comparePhoneChangeOtp = async function comparePhoneChangeOtp(otp) {
  if (!this.phoneChangeOtp) {
    return false;
  }

  return bcrypt.compare(otp, this.phoneChangeOtp);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    role: this.role,
    address: this.address,
    image: this.image,
    employeeImage: this.image,
    nidImage: this.nidImage,
    accessLevel: this.accessLevel,
    accessSections: this.accessSections,
    isActive: this.isActive,
    isVerified: this.isVerified,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    lastLoginAt: this.lastLoginAt,
  };
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
