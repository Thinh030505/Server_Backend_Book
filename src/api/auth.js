import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1/auth';

export async function registerApi({ name, email, password, phone, avatar }) {
  const requestData = {
    name,
    email,
    password,
    phone,
    avatar: avatar || null // Đảm bảo không gửi undefined
  };

  console.log('🚀 Calling register API:', `${API_URL}/register`);

  // Log thông tin avatar chi tiết
  let avatarLog = '❌ No avatar';
  if (avatar) {
    if (typeof avatar === 'object' && avatar.base64 && avatar.info) {
      avatarLog = `✅ Has avatar với metadata: ${avatar.info.fileName} (${avatar.info.fileSizeFormatted}, ${avatar.info.fileType})`;
      console.log('📸 Avatar object chi tiết:', {
        hasBase64: !!avatar.base64,
        base64Length: avatar.base64?.length || 0,
        base64Start: avatar.base64?.substring(0, 50) + '...',
        hasInfo: !!avatar.info,
        info: avatar.info
      });
    } else if (typeof avatar === 'string') {
      avatarLog = `✅ Has avatar (base64: ${avatar.length} chars)`;
      console.log('📸 Avatar string chi tiết:', {
        length: avatar.length,
        startsWith: avatar.substring(0, 50) + '...',
        isBase64: avatar.startsWith('data:image')
      });
    } else {
      avatarLog = `✅ Has avatar (object)`;
      console.log('📸 Avatar object (không có base64/info):', avatar);
    }
  }

  console.log('📦 Request payload summary:', {
    name: requestData.name,
    email: requestData.email,
    password: '***',
    phone: requestData.phone,
    avatar: avatarLog
  });

  try {
    const res = await axios.post(`${API_URL}/register`, requestData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Register API Response:', res.data);
    return res.data; // { message, token, user }
  } catch (error) {
    console.error('❌ Register API Error:', error.response?.data || error.message);
    throw error;
  }
}

export async function loginApi({ email, password }) {
  console.log('🚀 Calling login API:', `${API_URL}/login`);
  console.log('📦 Login request payload:', {
    email,
    hasPassword: !!password,
    passwordLength: password ? password.length : 0
  });

  try {
    // Normalize email trước khi gửi (lowercase + trim)
    const normalizedEmail = email ? email.toLowerCase().trim() : '';
    const trimmedPassword = password ? password.trim() : '';

    const res = await axios.post(`${API_URL}/login`, {
      email: normalizedEmail,
      password: trimmedPassword
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Login API Response:', {
      hasToken: !!res.data.token,
      hasUser: !!res.data.user,
      userEmail: res.data.user?.email
    });

    return res.data; // { message, token, user }
  } catch (error) {
    console.error('❌ Login API Error:', {
      url: error.config?.url,
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      request: error.config?.data
    });

    // Xử lý các loại lỗi khác nhau
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      throw new Error('Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không.');
    }

    throw error;
  }
}


