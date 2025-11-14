<template>
  <div class="p-4 space-y-4">
    <h1 class="text-xl font-bold">Auth Demo</h1>

    <section class="space-y-2">
      <h2 class="font-semibold">Register</h2>
      <form @submit.prevent="handleRegister" class="space-y-2">
        <input
          v-model="registerForm.name"
          type="text"
          placeholder="Name"
          class="border px-2 py-1 rounded w-full"
        />
        <input
          v-model="registerForm.email"
          type="email"
          placeholder="Email"
          class="border px-2 py-1 rounded w-full"
        />
        <input
          v-model="registerForm.password"
          type="password"
          placeholder="Password"
          class="border px-2 py-1 rounded w-full"
        />
        <button
          type="submit"
          class="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
        >
          Register
        </button>
      </form>
    </section>

    <section class="space-y-2">
      <h2 class="font-semibold">Login</h2>
      <form @submit.prevent="handleLogin" class="space-y-2">
        <input
          v-model="loginForm.email"
          type="email"
          placeholder="Email"
          class="border px-2 py-1 rounded w-full"
        />
        <input
          v-model="loginForm.password"
          type="password"
          placeholder="Password"
          class="border px-2 py-1 rounded w-full"
        />
        <button
          type="submit"
          class="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
        >
          Login
        </button>
      </form>
    </section>

    <section v-if="currentUser" class="space-y-1 border-t pt-4">
      <h2 class="font-semibold">Current user</h2>
      <p><strong>Name:</strong> {{ currentUser.name }}</p>
      <p><strong>Email:</strong> {{ currentUser.email }}</p>
      <p><strong>createdAt (VN):</strong> {{ currentUser.createdAtLocalStr }}</p>
      <p><strong>updatedAt (VN):</strong> {{ currentUser.updatedAtLocalStr }}</p>
    </section>

    <p v-if="message" class="text-sm text-red-600">{{ message }}</p>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { registerApi, loginApi } from '../api/auth';

const registerForm = reactive({
  name: '',
  email: '',
  password: ''
});

const loginForm = reactive({
  email: '',
  password: ''
});

const currentUser = ref(null);
const message = ref('');

async function handleRegister() {
  try {
    message.value = '';
    const data = await registerApi(registerForm);
    message.value = data.message;
    currentUser.value = data.user;
    localStorage.setItem('token', data.token);
  } catch (err) {
    message.value = err?.response?.data?.message || 'Lỗi đăng ký';
  }
}

async function handleLogin() {
  try {
    message.value = '';
    const data = await loginApi(loginForm);
    message.value = data.message;
    currentUser.value = data.user;
    localStorage.setItem('token', data.token);
  } catch (err) {
    message.value = err?.response?.data?.message || 'Lỗi đăng nhập';
  }
}
</script>