import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const JWT_EXPIRES_IN = '7d';

function createToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export async function register(req, res) {
  try {
    const { name, email, password, phone, avatar } = req.body;

    // Debug: Log chi tiết request body
    console.log('📥 ========== REGISTER REQUEST ==========');
    console.log('📝 Request body received:', {
      name,
      email,
      phone,
      hasPassword: !!password,
      avatarType: typeof avatar,
      avatarIsString: typeof avatar === 'string',
      avatarIsObject: typeof avatar === 'object' && avatar !== null
    });

    // Log chi tiết avatar
    if (avatar) {
      if (typeof avatar === 'object' && avatar.base64) {
        console.log('📸 Avatar received với thông tin:', {
          fileName: avatar.info?.fileName || 'N/A',
          fileSize: avatar.info?.fileSizeFormatted || 'N/A',
          fileType: avatar.info?.fileType || 'N/A',
          uploadDate: avatar.info?.uploadDate || 'N/A',
          base64Length: avatar.base64?.length || 0,
          base64Preview: avatar.base64?.substring(0, 50) + '...'
        });
      } else if (typeof avatar === 'string') {
        console.log('📸 Avatar received (base64 only):', {
          length: avatar.length,
          preview: avatar.substring(0, 50) + '...',
          isBase64: avatar.startsWith('data:image')
        });
      }
    } else {
      console.log('❌ No avatar provided');
    }

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ name, email, password, phone.' });
    }

    // Normalize email để đảm bảo tìm đúng (lowercase + trim)
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'Email đã tồn tại.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Xử lý avatar: kiểm tra và lưu base64 string cùng thông tin ảnh
    let avatarValue = undefined;
    let avatarMetadata = null;

    if (avatar) {
      // Trường hợp 1: avatar là object chứa base64 và info
      if (typeof avatar === 'object' && avatar.base64) {
        const base64String = avatar.base64;
        if (base64String && typeof base64String === 'string' && base64String.trim() !== '' && base64String.startsWith('data:image')) {
          avatarValue = base64String.trim();
          avatarMetadata = avatar.info || null;
          console.log('✅ Avatar với metadata đã được nhận:', {
            fileName: avatarMetadata?.fileName || 'N/A',
            fileSize: avatarMetadata?.fileSizeFormatted || 'N/A',
            fileType: avatarMetadata?.fileType || 'N/A',
            uploadDate: avatarMetadata?.uploadDate || 'N/A'
          });
        } else {
          console.log('⚠️ Avatar object có base64 không hợp lệ, will use default');
        }
      }
      // Trường hợp 2: avatar là string base64 (backward compatibility)
      else if (typeof avatar === 'string' && avatar.trim() !== '') {
        if (avatar.startsWith('data:image')) {
          avatarValue = avatar.trim();
          console.log('✅ Avatar base64 đơn giản đã được nhận (không có metadata)');
        } else {
          console.log('⚠️ Avatar string không phải base64 format, will use default');
        }
      } else {
        console.log('⚠️ Avatar không đúng định dạng, will use default');
      }
    } else {
      console.log('ℹ️ No avatar provided, will use default from schema');
    }

    // Log thông tin avatar sẽ được lưu
    if (avatarValue) {
      console.log('💾 Avatar sẽ được lưu vào database:', {
        hasBase64: !!avatarValue,
        base64Length: avatarValue.length,
        hasMetadata: !!avatarMetadata,
        metadata: avatarMetadata
      });
    }

    const userData = {
      name,
      email: normalizedEmail, // Sử dụng normalized email
      password: hashedPassword,
      phone
    };

    // Chỉ thêm avatar nếu có giá trị hợp lệ
    if (avatarValue) {
      userData.avatar = avatarValue;
      console.log('✅ Avatar value đã được set vào userData:', {
        length: avatarValue.length,
        preview: avatarValue.substring(0, 50) + '...',
        isBase64: avatarValue.startsWith('data:image')
      });
      // Lưu metadata của avatar nếu có
      if (avatarMetadata) {
        userData.avatarInfo = {
          fileName: avatarMetadata.fileName || 'unknown',
          fileSize: avatarMetadata.fileSize || 0,
          fileSizeFormatted: avatarMetadata.fileSizeFormatted || '0 Bytes',
          fileType: avatarMetadata.fileType || 'unknown',
          uploadDate: avatarMetadata.uploadDate || new Date().toISOString(),
          extension: avatarMetadata.extension || 'unknown'
        };
        console.log('💾 Avatar metadata sẽ được lưu:', userData.avatarInfo);
      }
    } else {
      console.log('⚠️ AvatarValue là undefined/null, sẽ dùng default avatar từ schema');
    }

    console.log('💾 Creating user with data:', {
      ...userData,
      password: '***',
      hasAvatar: !!userData.avatar,
      avatarPreview: userData.avatar ? userData.avatar.substring(0, 50) + '...' : 'N/A',
      avatarLength: userData.avatar ? userData.avatar.length : 0
    });

    const user = await User.create(userData);

    console.log('✅ User created successfully!');
    console.log('👤 User avatar sau khi lưu:', user.avatar ? `✅ Saved (${user.avatar.length} chars, starts with: ${user.avatar.substring(0, 50)}...)` : '❌ Using default');
    console.log('👤 User avatar có phải URL default?', user.avatar && user.avatar.includes('ui-avatars.com') ? '⚠️ YES - Vẫn là URL mặc định!' : '✅ NO - Không phải URL mặc định');
    if (user.avatarInfo) {
      console.log('📸 Avatar metadata đã được lưu vào database:', {
        fileName: user.avatarInfo.fileName,
        fileSize: user.avatarInfo.fileSizeFormatted,
        fileType: user.avatarInfo.fileType,
        uploadDate: user.avatarInfo.uploadDate,
        extension: user.avatarInfo.extension
      });
    }
    console.log('📥 ======================================');

    const token = createToken(user._id);

    return res.status(201).json({
      message: 'Đăng ký thành công.',
      token,
      user: user.toJSON()
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Lỗi server.' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    console.log('📥 ========== LOGIN REQUEST ==========');
    console.log('📝 Login request received:', {
      email: email ? email.substring(0, 20) + '...' : 'N/A',
      hasPassword: !!password,
      passwordLength: password ? password.length : 0
    });

    // Validation: Kiểm tra email và password có tồn tại không
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ email và mật khẩu.' });
    }

    // Validation: Kiểm tra email có phải string không
    if (typeof email !== 'string' || typeof password !== 'string') {
      console.log('❌ Email or password is not a string');
      return res.status(400).json({ message: 'Email và mật khẩu phải là chuỗi ký tự hợp lệ.' });
    }

    // Normalize email và password (trim whitespace)
    const normalizedEmail = email.toLowerCase().trim();
    const trimmedPassword = password.trim();

    // Validation: Kiểm tra email và password không rỗng sau khi trim
    if (!normalizedEmail || !trimmedPassword) {
      console.log('❌ Email or password is empty after trim');
      return res.status(400).json({ message: 'Email và mật khẩu không được để trống.' });
    }

    // Validation: Kiểm tra định dạng email cơ bản
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      console.log('❌ Invalid email format:', normalizedEmail);
      return res.status(400).json({ message: 'Định dạng email không hợp lệ.' });
    }

    // Tìm user với email (đã được normalize)
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      console.log('❌ User not found with email:', normalizedEmail);
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }

    console.log('✅ User found:', {
      id: user._id,
      email: user.email,
      hasPassword: !!user.password,
      passwordHashLength: user.password ? user.password.length : 0,
      passwordHashStart: user.password ? user.password.substring(0, 10) + '...' : 'N/A'
    });

    // Validation: Kiểm tra user có password hash không
    if (!user.password || user.password.length < 10) {
      console.log('❌ User password hash is invalid');
      return res.status(500).json({ message: 'Lỗi dữ liệu người dùng. Vui lòng liên hệ quản trị viên.' });
    }

    // So sánh password (đã được trim)
    const isMatch = await bcrypt.compare(trimmedPassword, user.password);
    console.log('🔐 Password comparison result:', {
      isMatch,
      inputPasswordLength: trimmedPassword.length,
      storedPasswordHashStart: user.password.substring(0, 20) + '...'
    });

    if (!isMatch) {
      console.log('❌ Password không khớp cho user:', normalizedEmail);
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }

    // Tạo token
    const token = createToken(user._id);
    if (!token) {
      console.log('❌ Failed to create token');
      return res.status(500).json({ message: 'Lỗi tạo token. Vui lòng thử lại.' });
    }

    console.log('✅ Login successful:', {
      userId: user._id,
      email: user.email,
      hasToken: !!token,
      tokenLength: token.length
    });
    console.log('📥 ======================================');

    // Trả về response (ẩn password)
    const userResponse = user.toJSON();

    // Vẫn trả về avatar trong response (sẽ được lưu trong localStorage nhưng không phải base64 đầy đủ)
    // Frontend sẽ tự xử lý việc lưu vào localStorage
    console.log('📤 Returning user response:', {
      hasAvatar: !!userResponse.avatar,
      avatarLength: userResponse.avatar ? userResponse.avatar.length : 0,
      avatarType: userResponse.avatar ? (userResponse.avatar.startsWith('data:image') ? 'base64' : 'url') : 'none'
    });

    return res.json({
      message: 'Đăng nhập thành công.',
      token,
      user: userResponse
    });
  } catch (err) {
    console.error('❌ Login error:', err);
    return res.status(500).json({ message: 'Lỗi server. Vui lòng thử lại sau.' });
  }
}


