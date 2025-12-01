<template>
  <div class="relative w-full h-screen flex items-center justify-center overflow-hidden">
    <video
      autoplay
      muted
      loop
      playsinline
      class="w-[100%] h-full object-cover"
    >
      <source
        src="https://gw.alipayobjects.com/v/huamei_gcee1x/afts/video/jXRBRK_VAwoAAAAAAAAAAAAAK4eUAQBr"
        type="video/mp4"
      />
    </video>
    <div class="absolute z-10 w-full flex flex-col items-center justify-center px-8">
      <!-- Logo phía trên -->
      <div class="mb-8">
        <img :src="Logo" alt="Logo" class="w-32 h-32 object-contain opacity-90" />
      </div>
      <!-- Form đăng nhập -->
      <div class="w-[400px] p-6 rounded-lg bg-transparent shadow-lg">
        <h2 class="text-center text-[30px] font-semibold mb-4 text-white">Đăng Nhập</h2>
        <a-form :model="form" :rules="rules" @finish="onFinish">
          <a-form-item name="email">
            <a-input v-model:value="form.email" class="mb-[20px]" placeholder="Email" />
          </a-form-item>
          <a-form-item name="password">
            <a-input-password v-model:value="form.password" placeholder="Mật khẩu" />
          </a-form-item>
          <a-button type="primary" html-type="submit" block :loading="loading">
            Đăng Nhập
          </a-button>
        </a-form>
        <div class="text-center mt-20">
          <router-link to="/Register" class="text-white underline">Chưa có tài khoản? Đăng ký</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { loginApi } from '../api/auth'
import Logo from '@/assets/images/Logo.png'

const router = useRouter()
const loading = ref(false)

const form = reactive({
  email: '',
  password: ''
})

const rules = {
  email: [
    { required: true, message: 'Vui lòng nhập email' },
    { type: 'email', message: 'Email không hợp lệ' }
  ],
  password: [{ required: true, message: 'Vui lòng nhập mật khẩu' }]
}

const onFinish = async () => {
  loading.value = true
  try {
    // Validate form trước khi gửi
    if (!form.email || !form.password) {
      message.error('Vui lòng nhập đầy đủ email và mật khẩu')
      loading.value = false
      return
    }

    // Normalize email và password
    const normalizedEmail = form.email.trim().toLowerCase()
    const trimmedPassword = form.password.trim()

    if (!normalizedEmail || !trimmedPassword) {
      message.error('Email và mật khẩu không được để trống')
      loading.value = false
      return
    }

    console.log('📤 Preparing login request:', {
      email: normalizedEmail,
      hasPassword: !!trimmedPassword,
      passwordLength: trimmedPassword.length
    })

    const data = await loginApi({
      email: normalizedEmail,
      password: trimmedPassword
    })

    const { token, user } = data

    if (!token) {
      message.error('Đăng nhập thất bại. Vui lòng thử lại.')
      loading.value = false
      return
    }

    // Lưu token với nhiều key để đảm bảo tương thích
    localStorage.setItem('token', token)
    localStorage.setItem('access_token', token)
    localStorage.setItem('authToken', token)
    localStorage.setItem('accessToken', token)

    // Lưu thông tin user (KHÔNG lưu avatar base64 vì quá lớn - gây QuotaExceededError)
    if (user) {
      // Tạo user object nhỏ gọn, loại bỏ avatar base64 để tránh QuotaExceededError
      const userWithoutAvatar = {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAtVN: user.createdAtVN,
        updatedAtVN: user.updatedAtVN,
        avatarInfo: user.avatarInfo, // Giữ metadata nhưng không lưu base64
        // KHÔNG lưu avatar base64 - sẽ lấy từ database khi cần
        // Nếu avatar là URL (không phải base64), giữ lại
        avatar: user.avatar && !user.avatar.startsWith('data:image') ? user.avatar : null
      }
      
      try {
        localStorage.setItem('current_user', JSON.stringify(userWithoutAvatar))
        localStorage.setItem('user', JSON.stringify(userWithoutAvatar))
        console.log('✅ User data saved to localStorage (without large avatar base64):', {
          id: userWithoutAvatar._id,
          email: userWithoutAvatar.email,
          name: userWithoutAvatar.name,
          hasAvatarInfo: !!userWithoutAvatar.avatarInfo
        })
      } catch (storageError) {
        if (storageError.name === 'QuotaExceededError') {
          console.error('❌ localStorage quota exceeded. Trying to clear old data...')
          // Thử xóa một số key cũ
          try {
            localStorage.removeItem('user_avatars')
            localStorage.setItem('current_user', JSON.stringify(userWithoutAvatar))
            localStorage.setItem('user', JSON.stringify(userWithoutAvatar))
            console.log('✅ Retry successful after clearing old data')
          } catch (retryError) {
            console.error('❌ Still failed after cleanup. User data too large.')
            message.warning('Lưu thông tin người dùng thất bại do bộ nhớ đầy. Đăng nhập vẫn thành công.')
          }
        } else {
          throw storageError
        }
      }
    }

    message.success('Đăng nhập thành công')

    // Kiểm tra xem có return URL từ React app không
    const urlParams = new URLSearchParams(window.location.search)
    const returnUrl = urlParams.get('return')
    
    // Nếu có return URL từ React app, redirect về React app
    if (returnUrl) {
      const reactAppUrl = 'http://localhost:5173'
      window.location.href = `${reactAppUrl}${returnUrl}`
    } else {
      // Redirect đến trang Data trong Vue app
      router.push('/Data')
    }
  } catch (error) {
    console.error('❌ Login error:', error)
    
    // Xử lý các loại lỗi khác nhau
    if (error.message && error.message.includes('kết nối đến server')) {
      message.error('Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không.')
    } else if (error.response?.data?.message) {
      message.error(error.response.data.message)
    } else {
      message.error('Sai tài khoản hoặc mật khẩu')
    }
  } finally {
    loading.value = false
  }
}
</script>

