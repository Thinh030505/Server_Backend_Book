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
    createdAtVN: {
      type: String,
      default: function () {
        return dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DDTHH:mm:ss.SSSZ');
      }
    },
    updatedAtVN: {
      type: String,
      default: function () {
        return dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DDTHH:mm:ss.SSSZ');
      }
    }
  },
);


userSchema.pre('save', function (next) {
  const nowVN = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DDTHH:mm:ss.SSSZ');
  if (!this.createdAtVN) this.createdAtVN = nowVN;
  this.updatedAtVN = nowVN;
  next();
});

userSchema.pre('findOneAndUpdate', function (next) {
  const nowVN = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DDTHH:mm:ss.SSSZ');
  this.set({ updatedAtVN: nowVN });
  next();
});

const User = mongoose.model('User', userSchema);

export default User;


