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
    <div class="relative z-10 w-full flex flex-col items-center justify-center px-8 py-4">
      <!-- Logo phía trên -->
      <div class="mb-3">
        <img :src="Logo" alt="Logo" class="w-20 h-20 object-contain opacity-90" />
      </div>

      <!-- Form đăng ký -->
      <div class="w-[420px] p-3 rounded-lg bg-white/10 backdrop-blur-md shadow-2xl register-form">
        <h2 class="text-center text-[22px] font-semibold mb-2 text-white">Đăng Ký</h2>
        <a-form :model="form" :rules="rules" @finish="onFinish" layout="vertical">
          
          <!-- Avatar Upload -->
          <a-form-item label="" class="text-white flex justify-center">
            <div class="flex flex-col items-center gap-2">
              <a-upload
                name="avatar"
                list-type="picture-card"
                class="avatar-uploader"
                :show-upload-list="false"
                :before-upload="beforeUpload"
                accept="image/*"
              >
                <div v-if="avatarUrl" class="w-[70px] h-[70px] rounded-full overflow-hidden flex items-center justify-center relative bg-gray-200">
                  <img 
                    :src="avatarUrl" 
                    alt="avatar" 
                    class="w-full h-full object-cover rounded-full"
                    @error="handleImageError"
                    @load="handleImageLoad"
                  />
                  <div class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    <span class="text-white text-[10px]">Thay đổi</span>
                  </div>
                </div>
                <div v-else class="w-[70px] h-[70px] flex items-center justify-center border-2 border-dashed border-white/50 rounded-full hover:border-white transition-colors">
                  <i class="fa-solid fa-user text-white text-base"></i>
                </div>
              </a-upload>
              <p class="text-white/70 text-[11px] text-center">
                Ảnh đại diện (không giới hạn kích thước)
              </p>
            </div>
          </a-form-item>

          <a-form-item name="fullName" class="py-[10px] px-[30px]">
            <a-input 
              v-model:value="form.fullName" 
              placeholder="Họ tên"
              size="small"
            />
          </a-form-item>

          <a-form-item name="email" class="py-[10px] px-[30px]">
            <a-input 
              v-model:value="form.email" 
              placeholder="Email"
              size="small"
            />
          </a-form-item>

          <a-form-item name="password" class="py-[10px] px-[30px]">
            <a-input-password 
              v-model:value="form.password" 
              placeholder="Mật khẩu"
              size="small"
            />
          </a-form-item>

          <a-form-item name="phone" class="py-[10px] px-[30px]">
            <a-input 
              v-model:value="form.phone" 
              placeholder="Số điện thoại"
              size="small"
            />
          </a-form-item>

          <a-button 
            type="primary" 
            html-type="submit" 
            block 
            :loading="loading"
            size="middle"
            class="mt-1"
          >
            Đăng Ký
          </a-button>
        </a-form>

        <div class="text-center mt-2">
          <router-link to="/" class="text-blue-300 hover:text-blue-200 hover:underline transition-colors text-sm">
            Đã có tài khoản? Đăng nhập
          </router-link>
        </div>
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
const avatarInfo = ref(null) // Lưu thông tin ảnh (fileName, fileSize, fileType, uploadDate)

// Xử lý khi ảnh load thành công
const handleImageLoad = () => {
  console.log('✅ Image displayed successfully!')
}

// Xử lý khi ảnh load lỗi
const handleImageError = (e) => {
  console.error('❌ Error displaying image:', e)
  message.error('Không thể hiển thị ảnh!')
  avatarUrl.value = ''
}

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

// Hàm format kích thước file
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// ✅ Xử lý upload avatar (chuyển sang base64) — không giới hạn kích thước
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('Chỉ được tải lên file ảnh!')
    return false
  }

  // Không kiểm tra kích thước ở đây — chấp nhận mọi kích thước

  // Hiển thị ảnh ngay từ file object (temporary URL) để preview nhanh
  const objectUrl = URL.createObjectURL(file)
  avatarUrl.value = objectUrl
  avatarFile.value = file

  // Chuyển file sang base64 để lưu vào database
  const reader = new FileReader()
  reader.onload = (e) => {
    const base64String = e.target.result
    
    // Lưu thông tin đầy đủ về ảnh vừa upload
    avatarInfo.value = {
      fileName: file.name,
      fileSize: file.size,
      fileSizeFormatted: formatFileSize(file.size),
      fileType: file.type,
      uploadDate: new Date().toISOString(),
      base64Length: base64String.length,
      extension: file.name.split('.').pop().toLowerCase()
    }
    
    // Cập nhật lại với base64 string để có thể lưu vào database
    avatarUrl.value = base64String
    
    // Giải phóng object URL
    URL.revokeObjectURL(objectUrl)
    
    console.log('✅ Avatar file loaded and converted to base64!')
    console.log('📊 Avatar info đã lưu:', avatarInfo.value)
    console.log('📊 Base64 preview:', base64String.substring(0, 100) + '...')
    console.log('📊 Is valid base64:', base64String.startsWith('data:image'))
    
    message.success(`Tải ảnh thành công! (${avatarInfo.value.fileName}, ${avatarInfo.value.fileSizeFormatted})`)
  }
  reader.onerror = (error) => {
    console.error('❌ Error reading file:', error)
    message.error('Lỗi khi đọc file ảnh!')
    // Nếu lỗi, vẫn giữ object URL để hiển thị
  }
  reader.readAsDataURL(file)

  return false // Prevent auto upload
}

const onFinish = async () => {
  loading.value = true
  try {
    // Debug: Kiểm tra avatar trước khi gửi
    const hasAvatar = avatarUrl.value && avatarUrl.value.trim() !== '' && avatarUrl.value.startsWith('data:image')
    
    console.log('📤 Preparing to send register request...')
    console.log('📤 Avatar status:', {
      hasAvatar,
      avatarUrlExists: !!avatarUrl.value,
      avatarUrlType: typeof avatarUrl.value,
      avatarUrlLength: avatarUrl.value ? avatarUrl.value.length : 0,
      isBase64: avatarUrl.value ? avatarUrl.value.startsWith('data:image') : false,
      preview: avatarUrl.value ? avatarUrl.value.substring(0, 100) + '...' : 'N/A',
      avatarInfo: avatarInfo.value
    })
    
    // Đảm bảo avatar là base64 string hợp lệ và có thông tin ảnh
    let avatarToSend = null
    if (hasAvatar) {
      if (avatarInfo.value) {
        // Gửi cả base64 và metadata của ảnh
        avatarToSend = {
          base64: avatarUrl.value,
          info: avatarInfo.value
        }
        console.log('✅ Avatar với thông tin sẽ được gửi:', {
          fileName: avatarInfo.value.fileName,
          fileSize: avatarInfo.value.fileSizeFormatted,
          fileType: avatarInfo.value.fileType,
          uploadDate: avatarInfo.value.uploadDate
        })
      } else {
        // Fallback: chỉ gửi base64 nếu không có info
        avatarToSend = avatarUrl.value
        console.log('⚠️ Avatar sẽ được gửi nhưng thiếu thông tin metadata (chỉ base64)')
      }
    } else {
      console.log('⚠️ No avatar will be sent (will use default)')
    }
    
    // Gọi API đăng ký backend
    const data = await registerApi({
      name: form.fullName,
      email: form.email,
      password: form.password,
      phone: form.phone,
      avatar: avatarToSend
    })

    const { token, user } = data

    // Lưu token và user
    localStorage.setItem('access_token', token)
    localStorage.setItem('current_user', JSON.stringify(user))

    // KHÔNG lưu avatar base64 vào localStorage vì quá lớn (QuotaExceededError)
    // Avatar đã được lưu vào database, sẽ lấy từ user.avatar khi cần hiển thị
    console.log('✅ User đã được tạo với avatar từ database:', {
      hasAvatar: !!user?.avatar,
      avatarLength: user?.avatar?.length || 0,
      avatarSource: user?.avatar?.substring(0, 50) + '...' || 'N/A'
    })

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

/* Force upload container size to match the visible circle */
:deep(.avatar-uploader) {
  display: inline-flex;
  width: 70px;
  height: 70px;
  align-items: center;
  justify-content: center;
}
:deep(.avatar-uploader .ant-upload) {
  width: 70px !important;
  height: 70px !important;
  padding: 0 !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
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

/* Thu gọn chiều cao form và căn đều khoảng cách */
.register-form :deep(.ant-form-item) {
  margin-bottom: 8px !important;
}
.register-form :deep(.ant-form-item-label > label) {
  font-size: 12px !important;
}
.register-form :deep(.ant-input),
.register-form :deep(.ant-input-password) {
  height: 36px !important;
}
</style>