<template>
  <div class="relative min-h-screen flex items-center justify-center overflow-hidden">
    <!-- Video nền -->
    <video
      autoplay
      muted
      loop
      playsinline
      class="absolute inset-0 w-full h-full object-cover"
    >
      <source
        src="https://gw.alipayobjects.com/v/huamei_gcee1x/afts/video/jXRBRK_VAwoAAAAAAAAAAAAAK4eUAQBr"
        type="video/mp4"
      />
    </video>

    <!-- Container với logo và form -->
    <div class="relative z-10 w-full flex items-center justify-center gap-8 px-8">
      <!-- Logo bên trái -->
      <div class="hidden lg:block">
        <img :src="Logo" alt="Logo" class="w-32 h-32 object-contain opacity-90" />
      </div>

      <!-- Form đăng ký -->
      <div class="w-[450px] p-6 rounded-lg bg-white/10 backdrop-blur-md shadow-2xl">
        <h2 class="text-center text-[30px] font-semibold mb-6 text-white">Đăng Ký</h2>
        <a-form :model="form" :rules="rules" @finish="onFinish" layout="vertical">
          
          <!-- Avatar Upload -->
          <a-form-item label="Ảnh đại diện" class="text-white">
            <div class="flex flex-col items-center gap-3">
              <a-upload
                name="avatar"
                list-type="picture-card"
                class="avatar-uploader"
                :show-upload-list="false"
                :before-upload="beforeUpload"
                accept="image/*"
              >
                <div v-if="avatarUrl" class="relative">
                  <img :src="avatarUrl" alt="avatar" class="w-[100px] h-[100px] rounded-full object-cover" />
                  <div class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <span class="text-white text-sm">Thay đổi</span>
                  </div>
                </div>
                <div v-else class="flex flex-col items-center justify-center w-[100px] h-[100px] border-2 border-dashed border-white/50 rounded-full hover:border-white transition-colors">
                  <i class="fa-solid fa-camera text-white text-2xl mb-2"></i>
                  <span class="text-white text-xs">Tải ảnh</span>
                </div>
              </a-upload>
              <p class="text-white/70 text-xs text-center">
                Chọn ảnh đại diện (tùy chọn)
              </p>
            </div>
          </a-form-item>

          <a-form-item name="fullName">
            <a-input 
              v-model:value="form.fullName" 
              placeholder="Họ tên"
              size="large"
            />
          </a-form-item>

          <a-form-item name="email">
            <a-input 
              v-model:value="form.email" 
              placeholder="Email"
              size="large"
            />
          </a-form-item>

          <a-form-item name="password">
            <a-input-password 
              v-model:value="form.password" 
              placeholder="Mật khẩu"
              size="large"
            />
          </a-form-item>

          <a-form-item name="phone">
            <a-input 
              v-model:value="form.phone" 
              placeholder="Số điện thoại"
              size="large"
            />
          </a-form-item>

          <a-button 
            type="primary" 
            html-type="submit" 
            block 
            :loading="loading"
            size="large"
            class="mt-2"
          >
            Đăng Ký
          </a-button>
        </a-form>

        <div class="text-center mt-4">
          <router-link to="/" class="text-blue-300 hover:text-blue-200 hover:underline transition-colors">
            Đã có tài khoản? Đăng nhập
          </router-link>
        </div>
      </div>

      <!-- Logo bên phải -->
      <div class="hidden lg:block">
        <img :src="Logo" alt="Logo" class="w-32 h-32 object-contain opacity-90" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { registerApi } from '../api/auth'
import Logo from '@/assets/images/Logo.png'

const router = useRouter()
const loading = ref(false)
const avatarUrl = ref('')
const avatarFile = ref(null)

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  phone: ''
})

const rules = {
  fullName: [{ required: true, message: 'Vui lòng nhập họ tên' }],
  email: [
    { required: true, message: 'Vui lòng nhập email' },
    { type: 'email', message: 'Email không hợp lệ' }
  ],
  password: [
    { required: true, message: 'Vui lòng nhập mật khẩu' },
    { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' }
  ],
  phone: [
    { required: true, message: 'Vui lòng nhập số điện thoại' },
    { pattern: /^[0-9]{10,11}$/, message: 'Số điện thoại không hợp lệ' }
  ]
}

// ✅ Xử lý upload avatar (chuyển sang base64)
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('Chỉ được tải lên file ảnh!')
    return false
  }

  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    message.error('Ảnh phải nhỏ hơn 2MB!')
    return false
  }

  // Chuyển file sang base64
  const reader = new FileReader()
  reader.onload = (e) => {
    avatarUrl.value = e.target.result
    avatarFile.value = file
    message.success('Tải ảnh thành công!')
  }
  reader.readAsDataURL(file)

  return false // Prevent auto upload
}

const onFinish = async () => {
  loading.value = true
  try {
    // Gọi API đăng ký backend
    const data = await registerApi({
      name: form.fullName,
      email: form.email,
      password: form.password,
      phone: form.phone
    })

    const { token, user } = data

    // Lưu token và user
    localStorage.setItem('access_token', token)
    localStorage.setItem('current_user', JSON.stringify(user))

    // Lưu avatar (nếu có) theo _id
    if (avatarUrl.value && user?._id) {
      const avatarMap = JSON.parse(localStorage.getItem('user_avatars') || '{}')
      avatarMap[user._id] = avatarUrl.value
      localStorage.setItem('user_avatars', JSON.stringify(avatarMap))
    }

    message.success('Đăng ký thành công!')
    router.push('/')
  } catch (error) {
    console.error('❌ Lỗi đăng ký:', error)
    message.error(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại!')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Custom styling cho upload avatar */
:deep(.avatar-uploader .ant-upload) {
  border: none !important;
  background: transparent !important;
}

:deep(.ant-form-item-label > label) {
  color: white !important;
  font-weight: 500;
}

:deep(.ant-input),
:deep(.ant-input-password) {
  background: rgba(255, 255, 255, 0.9) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
}

:deep(.ant-input:hover),
:deep(.ant-input-password:hover) {
  background: rgba(255, 255, 255, 1) !important;
  border-color: #1890ff !important;
}

:deep(.ant-btn-primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
  font-weight: 600;
  height: 45px;
}

:deep(.ant-btn-primary:hover) {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%) !important;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}
</style>