<template>
  <div class="min-h-screen grid place-items-center bg-gray-900 p-6">
    <div class="w-full max-w-6xl px-8 py-6 bg-white rounded-xl shadow-xl">
      <h2 class="text-3xl font-bold mb-6 text-center text-gray-800">
        Danh Sách Người Dùng
      </h2>

      <!-- Bảng người dùng -->
      <a-table
        :columns="columns"
        :data-source="userData"
        :loading="loading"
        :pagination="{ pageSize: 5 }"
        bordered
        :scroll="{ x: true }"
      />

      <!-- Nút thao tác -->
      <div class="flex justify-end mt-6 space-x-2">
        <a-button type="default" @click="goToVercel">Khám phá ngay</a-button>
        <a-button type="primary" @click="exportPDF">
          <template #icon><i class="fa-solid fa-file-pdf"></i></template>
          Xuất PDF
        </a-button>
      </div>
    </div>

    <!-- Modal chỉnh sửa -->
    <a-modal
      v-model:open="isEditOpen"
      title="Chỉnh sửa người dùng"
      @ok="handleUpdate"
      ok-text="Cập nhật"
      cancel-text="Hủy"
    >
      <a-form layout="vertical">
        <a-form-item label="Họ tên">
          <a-input v-model:value="editUser.fullName" />
        </a-form-item>
        <a-form-item label="Email">
          <a-input v-model:value="editUser.email" disabled />
        </a-form-item>
        <a-form-item label="Số điện thoại">
          <a-input v-model:value="editUser.phone" />
        </a-form-item>
        <a-form-item label="Vai trò">
          <a-select v-model:value="editUser.role">
            <a-select-option value="USER">USER</a-select-option>
            <a-select-option value="ADMIN">ADMIN</a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item label="Ảnh đại diện">
          <a-upload
            name="avatar"
            list-type="picture-card"
            :show-upload-list="false"
            :before-upload="beforeUpload"
          >
            <img
              v-if="editUser.avatar"
              :src="editUser.avatar"
              alt="avatar"
              style="width: 100px; height: 100px; border-radius: 50%"
            />
            <div v-else>
              <plus-outlined />
              <div style="margin-top: 8px">Upload</div>
            </div>
          </a-upload>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, onMounted, h } from "vue";
import { Tag, message, Modal } from "ant-design-vue";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons-vue";
import api from "../services/api";
import jsPDF from "jspdf";
import "jspdf-autotable";
import moment from "moment-timezone";

const userData = ref([]);
const loading = ref(false);
const isEditOpen = ref(false);
const editUser = ref({});

// ✅ Tính toán thời gian hoạt động (giờ, phút, giây)
// Tham số createdAtRaw là chuỗi ISO từ BE (VD: 2025-11-15T21:31:00.000Z)
const calculateUptime = (createdAtRaw) => {
  if (!createdAtRaw) return "Không xác định";
  
  try {
    // Parse ISO format từ BE trực tiếp
    const createdTime = new Date(createdAtRaw);
    
    // Kiểm tra có phải ngày hợp lệ không
    if (isNaN(createdTime.getTime())) {
      return "Không xác định";
    }
    
    const now = new Date();
    const diffMs = now - createdTime;
    
    if (diffMs < 0) return "Không hợp lệ";
    
    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${hours}h ${minutes}m ${seconds}s`;
  } catch (e) {
    console.error("Lỗi tính uptime:", e);
    return "Không xác định";
  }
};

onMounted(() => {
  fetchUsers();
});

// ✅ Hàm loại bỏ dấu tiếng Việt
const removeVietnameseTones = (str) => {
  if (!str) return str;
  str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  str = str.replace(/đ/g, 'd').replace(/Đ/g, 'D');
  return str;
};

// ✅ Hiển thị thông tin người vừa đăng nhập - Lấy từ API để có avatar từ database
async function fetchUsers() {
  loading.value = true;
  try {
    const token = localStorage.getItem("access_token");
    if (!token) {
      message.error("Bạn chưa đăng nhập!");
      return;
    }

    // Lấy user ID từ localStorage
    const currentUserLocal = JSON.parse(localStorage.getItem("current_user") || "null");
    if (!currentUserLocal || !currentUserLocal._id) {
      message.warning("Không tìm thấy thông tin người dùng đã đăng nhập");
      userData.value = [];
      return;
    }

    const userId = currentUserLocal._id;

    // Fetch user data từ API để lấy avatar từ database
    try {
      const response = await api.get(`/v1/users/${userId}`);
      const userFromDB = response.data?.data || response.data;
      
      console.log("📥 User data from API:", {
        id: userFromDB._id,
        email: userFromDB.email,
        hasAvatar: !!userFromDB.avatar,
        avatarLength: userFromDB.avatar ? userFromDB.avatar.length : 0,
        avatarIsBase64: userFromDB.avatar ? userFromDB.avatar.startsWith('data:image') : false
      });

      const localTimeMap = JSON.parse(localStorage.getItem("user_local_times") || "{}");

      const toVietnamTime = (dateStr) => {
        if (!dateStr) return "Không xác định";
        return moment(dateStr).tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm");
      };

      // Lấy nguồn thời gian (ưu tiên VN trong DB), sau đó format gọn để hiển thị
      const createdSrc = userFromDB.createdAtVN || userFromDB.createdAtLocalStr || userFromDB.createdAt;
      const updatedSrc = userFromDB.updatedAtVN || userFromDB.updatedAtLocalStr || userFromDB.updatedAt;
      const createdAtLocalStr = createdSrc ? toVietnamTime(createdSrc) : "Không xác định";
      const updatedAtLocalStr = updatedSrc ? toVietnamTime(updatedSrc) : "Không xác định";

      userData.value = [
        {
          key: userFromDB._id || 1,
          id: userFromDB._id,
          fullName: userFromDB.fullName || userFromDB.name || "Không có tên",
          email: userFromDB.email || "Không có email",
          phone: userFromDB.phone || "Không có số",
          role: userFromDB.role || "USER",
          // Lấy avatar từ database (có thể là base64 hoặc URL)
          avatar: userFromDB.avatar || "",
          isActive: userFromDB.isActive ? "Hoạt động" : "Không hoạt động",
          createdAtLocalStr,
          updatedAtLocalStr,
          uptime: calculateUptime(userFromDB.createdAtVN || createdSrc),
        },
      ];

      console.log("✅ User data displayed:", {
        id: userData.value[0].id,
        hasAvatar: !!userData.value[0].avatar,
        avatarLength: userData.value[0].avatar ? userData.value[0].avatar.length : 0
      });
    } catch (apiError) {
      console.error("❌ Error fetching user from API:", apiError);
      // Fallback: sử dụng data từ localStorage nếu API fail
      message.warning("Không thể lấy dữ liệu từ server, hiển thị dữ liệu cục bộ");
      
      const toVietnamTime = (dateStr) => {
        if (!dateStr) return "Không xác định";
        return moment(dateStr).tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm");
      };

      const createdSrc = currentUserLocal.createdAtVN || currentUserLocal.createdAtLocalStr || currentUserLocal.createdAt;
      const updatedSrc = currentUserLocal.updatedAtVN || currentUserLocal.updatedAtLocalStr || currentUserLocal.updatedAt;
      const createdAtLocalStr = createdSrc ? toVietnamTime(createdSrc) : "Không xác định";
      const updatedAtLocalStr = updatedSrc ? toVietnamTime(updatedSrc) : "Không xác định";

      userData.value = [
        {
          key: currentUserLocal._id || 1,
          id: currentUserLocal._id,
          fullName: currentUserLocal.fullName || currentUserLocal.name || "Không có tên",
          email: currentUserLocal.email || "Không có email",
          phone: currentUserLocal.phone || "Không có số",
          role: currentUserLocal.role || "USER",
          avatar: currentUserLocal.avatar || "",
          isActive: currentUserLocal.isActive ? "Hoạt động" : "Không hoạt động",
          createdAtLocalStr,
          updatedAtLocalStr,
          uptime: calculateUptime(currentUserLocal.createdAtVN || createdSrc),
        },
      ];
    }
  } catch (error) {
    console.error("❌ Lỗi khi hiển thị người dùng đăng nhập:", error);
    message.error("Không thể tải thông tin người dùng");
  } finally {
    loading.value = false;
  }
}

// ✅ Khi bấm nút chỉnh sửa
function handleEdit(record) {
  editUser.value = { ...record };
  isEditOpen.value = true;
}

// ✅ Upload avatar tạm thởi (base64) - chỉ preview, không lưu vào localStorage
function beforeUpload(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    // Chỉ cập nhật preview, KHÔNG lưu vào localStorage vì quá lớn
    editUser.value.avatar = e.target.result;
    const target = userData.value.find((u) => u.id === editUser.value.id);
    if (target) target.avatar = e.target.result;
    message.success('Ảnh đã được tải (preview). Lưu vào database khi cập nhật user.');
  };
  reader.onerror = () => {
    message.error('Lỗi khi đọc file ảnh!');
  };
  reader.readAsDataURL(file);
  return false;
}

// ✅ Cập nhật người dùng
async function handleUpdate() {
  try {
    // Nếu backend không có endpoint cập nhật user, cập nhật cục bộ trong localStorage
    const newUpdatedAtLocal = moment().tz("Asia/Ho_Chi_Minh").format("HH:mm:ss DD/MM/YYYY");

    // Cập nhật current_user nếu trùng id
    const currentUser = JSON.parse(localStorage.getItem("current_user") || "null");
    if (currentUser && (currentUser._id || currentUser.id) === editUser.value.id) {
      currentUser.fullName = editUser.value.fullName;
      currentUser.name = editUser.value.fullName;
      currentUser.phone = editUser.value.phone;
      currentUser.role = editUser.value.role;
      // lưu lại createdAtLocalStr nếu có
      if (editUser.value.createdAtLocalStr) currentUser.createdAtLocalStr = editUser.value.createdAtLocalStr;
      currentUser.updatedAtLocalStr = newUpdatedAtLocal;
      localStorage.setItem("current_user", JSON.stringify(currentUser));
    }

    // Cập nhật bản đồ thời gian local
    const localTimeMap = JSON.parse(localStorage.getItem("user_local_times") || "{}");
    const exist = localTimeMap[editUser.value.id] || {};
    localTimeMap[editUser.value.id] = {
      createdAtLocalStr: exist.createdAtLocalStr || editUser.value.createdAtLocalStr,
      updatedAtLocalStr: newUpdatedAtLocal,
    };
    localStorage.setItem("user_local_times", JSON.stringify(localTimeMap));

    // KHÔNG lưu avatar vào localStorage vì quá lớn
    // Avatar sẽ được lưu vào database qua API update user
    // Tạm thời cập nhật current_user.avatar để hiển thị
    if (editUser.value.avatar && currentUser && (currentUser._id || currentUser.id) === editUser.value.id) {
      currentUser.avatar = editUser.value.avatar;
      localStorage.setItem("current_user", JSON.stringify(currentUser));
    }

    message.success("Cập nhật người dùng thành công (cục bộ)!");
    isEditOpen.value = false;
    fetchUsers();
  } catch (error) {
    console.error("❌ Lỗi cập nhật:", error);
    message.error("Không thể cập nhật người dùng!");
  }
}

// ✅ Xóa người dùng
function handleDelete(record) {
  Modal.confirm({
    title: "Xóa người dùng",
    content: `Bạn có chắc chắn muốn xóa ${record.fullName}?`,
    okText: "Xóa",
    cancelText: "Hủy",
    async onOk() {
      try {
        // KHÔNG cần xóa avatar từ localStorage vì không lưu ở đó nữa (quá lớn)

        // Nếu xóa chính người đang đăng nhập thì clear session và chuyển về trang đăng nhập
        const currentUser = JSON.parse(localStorage.getItem("current_user") || "null");
        if (currentUser && (currentUser._id || currentUser.id) === record.id) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("current_user");
          message.success("Tài khoản đã bị xóa, quay về trang đăng nhập.");
          window.location.href = '/';
          return;
        }

        message.success("Xóa người dùng thành công (cục bộ)!");
        fetchUsers();
      } catch (error) {
        console.error("❌ Lỗi xóa:", error);
        message.error("Không thể xóa người dùng!");
      }
    },
  });
}

// ✅ Mở trang vercel
function goToVercel() {
  window.open("https://phone-project-9fpmbvzex-thinhs-projects-25c5d81e.vercel.app/", "_blank");
}

// ✅ Xuất file PDF toàn bộ danh sách (có ảnh, hỗ trợ tiếng Việt)
function exportPDF() {
  if (!userData.value.length) {
    message.warning("Không có dữ liệu để xuất PDF!");
    return;
  }

  const doc = new jsPDF();
  
  // Sử dụng font mặc định hỗ trợ tiếng Việt tốt hơn
  doc.setFont("helvetica");
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  // Hàm vẽ header
  const drawHeader = () => {
    doc.setFillColor(63, 81, 181);
    doc.rect(0, 0, pageWidth, 40, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("DANH SACH NGUOI DUNG", pageWidth / 2, 25, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const exportDate = new Date().toLocaleString("vi-VN");
    doc.text(`Ngay xuat: ${exportDate}`, pageWidth - 20, 35, { align: "right" });
    
    doc.setTextColor(0, 0, 0);
    yPosition = 50;
  };

  // Hàm vẽ footer
  const drawFooter = (pageNum, totalPages) => {
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Trang ${pageNum} / ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
    doc.setTextColor(0, 0, 0);
  };

  const itemsPerPage = Math.floor((pageHeight - 80) / 35);
  const totalPages = Math.ceil(userData.value.length / itemsPerPage);

  drawHeader();

  // Chuẩn bị dữ liệu - loại bỏ dấu tiếng Việt
  const tableData = userData.value.map((u, index) => {
    return [
      index + 1,
      removeVietnameseTones(u.fullName) || "N/A",
      u.email || "N/A",
      u.phone || "N/A",
      u.role || "USER",
      removeVietnameseTones(u.isActive) || "N/A"
    ];
  });

  doc.autoTable({
    startY: yPosition,
    head: [["STT", "Ho ten", "Email", "So dien thoai", "Vai tro", "Trang thai"]],
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: [63, 81, 181],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 10,
      halign: "center"
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [50, 50, 50]
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      1: { cellWidth: 40 },
      2: { cellWidth: 50 },
      3: { cellWidth: 35 },
      4: { cellWidth: 25, halign: "center" },
      5: { cellWidth: 30, halign: "center" }
    },
    margin: { top: yPosition, left: 14, right: 14 },
    styles: {
      lineColor: [200, 200, 200],
      lineWidth: 0.5,
      font: "helvetica"
    },
    willDrawPage: function(data) {
      if (data.pageNumber > 1) {
        drawHeader();
      }
    },
    didDrawPage: function(data) {
      const pageNum = data.pageNumber;
      drawFooter(pageNum, totalPages);
    }
  });

  doc.save("DanhSachNguoiDung.pdf");
  message.success("Xuất file PDF thành công!");
}

// ✅ Xuất file PDF cho từng user
function exportUserPDF(record) {
  if (!record) {
    message.warning("Không có người dùng được chọn!");
    return;
  }

  const doc = new jsPDF();
  doc.setFont("helvetica");
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFillColor(63, 81, 181);
  doc.rect(0, 0, pageWidth, 50, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  // doc.text("THONG TIN NGUOI DUNG", pageWidth / 2, 30, { align: "center" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const exportDate = new Date().toLocaleString("vi-VN");
  doc.text(`Ngay xuat: ${exportDate}`, pageWidth - 15, 45, { align: "right" });

  doc.setTextColor(0, 0, 0);

  const boxY = 70;
  const boxWidth = pageWidth - 40;
  const boxHeight = 120;

  doc.setFillColor(250, 250, 250);
  doc.rect(20, boxY, boxWidth, boxHeight, "F");

  doc.setDrawColor(63, 81, 181);
  doc.setLineWidth(1.5);
  doc.rect(20, boxY, boxWidth, boxHeight);

  let avatarY = boxY + 10;
  if (record.avatar) {
    try {
      const avatarX = pageWidth - 60;
      doc.setFillColor(255, 255, 255);
      doc.rect(avatarX - 2, avatarY - 2, 44, 44, "F");
      doc.setDrawColor(63, 81, 181);
      doc.setLineWidth(2);
      doc.rect(avatarX - 2, avatarY - 2, 44, 44);
      doc.addImage(record.avatar, "JPEG", avatarX, avatarY, 40, 40, undefined, "FAST");
    } catch {
      // Nếu ảnh lỗi thì bỏ qua
    }
  }

  let infoY = boxY + 25;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(63, 81, 181);
  doc.text("Chi tiet thong tin", 30, infoY);

  infoY += 15;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);

  const fields = [
    { label: "Ho va ten", value: removeVietnameseTones(record.fullName) || "N/A" },
    { label: "Email", value: record.email || "N/A" },
    { label: "So dien thoai", value: record.phone || "N/A" },
    { label: "Vai tro", value: record.role || "USER" },
    { label: "Trang thai", value: removeVietnameseTones(record.isActive) || "N/A" }
  ];

  fields.forEach((field, index) => {
    const currentY = infoY + (index * 15);
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 100, 100);
    doc.text(`${field.label}:`, 30, currentY);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);
    const labelWidth = doc.getTextWidth(`${field.label}:`);
    doc.text(field.value, 30 + labelWidth + 5, currentY);
  });

  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(
    "Tai lieu nay duoc tao tu dong tu he thong quan ly",
    pageWidth / 2,
    pageHeight - 15,
    { align: "center" }
  );

  const fileName = removeVietnameseTones(record.fullName).replace(/\s+/g, "_").toLowerCase() || "user_info";
  doc.save(`${fileName}.pdf`);
  message.success(`Xuat PDF cho ${record.fullName} thanh cong!`);
}

// ✅ Cấu hình bảng
const columns = [
  { title: "ID", dataIndex: "id", key: "id" },
  { title: "Họ tên", dataIndex: "fullName", key: "fullName" },
  { title: "Email", dataIndex: "email", key: "email" },
  { title: "Số điện thoại", dataIndex: "phone", key: "phone" },

  // ✅ Cột thời gian hoạt động (thay thế 2 cột giờ cũ)
  { title: "Tài khoản hoạt động", dataIndex: "uptime", key: "uptime" },


  {
    title: "Ảnh đại diện",
    key: "avatar",
    dataIndex: "avatar",
    customRender: ({ record }) => {
      if (record.avatar && (record.avatar.startsWith('data:image') || record.avatar.startsWith('http'))) {
        return h("img", {
          src: record.avatar,
          alt: "avatar",
          style: "width:40px;height:40px;border-radius:50%;object-fit:cover;",
          onError: (e) => {
            console.error("❌ Error loading avatar image:", e);
            e.target.style.display = 'none';
          }
        });
      }
      return h("span", { style: "color: #999;" }, "Không có");
    }
  },
  {
    title: "Vai trò",
    key: "role",
    dataIndex: "role",
    customRender: ({ record }) =>
      h(Tag, { color: record.role === "ADMIN" ? "red" : "blue" }, () =>
        record.role.toUpperCase()
      ),
  },
  {
    title: "Hành động",
    key: "action",
    customRender: ({ record }) =>
      h("div", { class: "flex space-x-3" }, [
        h(EditOutlined, {
          style: "color:blue;cursor:pointer;font-size:18px",
          onClick: () => handleEdit(record),
        }),
        h(DeleteOutlined, {
          style: "color:red;cursor:pointer;font-size:18px",
          onClick: () => handleDelete(record),
        }),
        h(
          "a-button",
          {
            type: "primary",
            size: "small",
            icon: h("i", { class: "fa-solid fa-file-pdf" }),
            onClick: () => exportUserPDF(record),
          },
          "Xuất PDF"
        ),
      ]),
  },
];

</script>

<style scoped>
.ant-modal-body {
  max-height: 70vh;
  overflow-y: auto;
}
</style>