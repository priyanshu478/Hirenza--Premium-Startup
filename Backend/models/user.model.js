
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    phoneNumber: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "recruiter"],
      default: "student",
      required: true,
    },

    profile: {
      bio: {
        type: String,
        default: "",
      },

      skills: {
        type: [String],
        default: [],
      },

      experienceYears: {
        type: Number,
        default: 0,
      },

      // Education details
      education: {
        degree: {
          type: String,
          default: "",
        },
        branch: {
          type: String,
          default: "",
        },
        graduationYear: {
          type: Number,
          default: null,
        },
      },

      // Total professional experience
      experienceYears: {
        type: Number,
        default: 0,
        min: 0,
      },

      // Current location
      location: {
        type: String,
        default: "",
      },

      // Job preferences
      preferences: {
        jobType: {
          type: String,
          enum: ["full-time", "part-time", "contract", "internship"],
          default: "full-time",
        },
        minSalary: {
          type: Number,
          default: 0,
          min: 0,
        },
      },

      resume: {
        type: String,
        default: "",
      },

      resumeOriginalName: {
        type: String,
        default: "",
      },

      company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        default: null,
      },

      profilePhoto: {
        type: String,
        default: "",
      },

      profilePhotoPublicId: {
        type: String,
        default: "",
      },

      resumePublicId: {
        type: String,
        default: "",
      },
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
