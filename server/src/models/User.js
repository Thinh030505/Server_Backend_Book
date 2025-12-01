import mongoose from 'mongoose';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    avatar: {
      type: String,
      default: 'https://ui-avatars.com/api/?name=User&background=random&size=200&bold=true' // Ảnh mặc định với tên
    },
    avatarInfo: {
      fileName: { type: String, default: null },
      fileSize: { type: Number, default: null },
      fileSizeFormatted: { type: String, default: null },
      fileType: { type: String, default: null },
      uploadDate: { type: String, default: null },
      extension: { type: String, default: null }
    },
    createdAtVN: {
      type: String,
      default: function () {
        return dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
      }
    },
    updatedAtVN: {
      type: String,
      default: function () {
        return dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
      }
    }
  },
);


userSchema.pre('save', function (next) {
  const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
  if (!this.createdAtVN) this.createdAtVN = nowVN;
  this.updatedAtVN = nowVN;
  next();
});

userSchema.pre('findOneAndUpdate', function (next) {
  const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
  this.set({ updatedAtVN: nowVN });
  next();
});

const User = mongoose.model('User', userSchema);

export default User;


