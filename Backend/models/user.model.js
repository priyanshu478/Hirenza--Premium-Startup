import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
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
    enum: ['student', 'recruiter'],
    default: "student",
    required: true,
  },
    profile:{
        bio: {
            type: String,
            default: "",
        },
        skills: {
            type: [String],
            default: [],
        },
        experience: {
            type: [String],
            default: [],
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
    }
}, {timestamps: true});

const User = mongoose.model("User", userSchema);
export default User;