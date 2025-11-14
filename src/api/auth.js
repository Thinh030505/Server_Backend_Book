import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1/auth';

export async function registerApi({ name, email, password, phone }) {
  const res = await axios.post(`${API_URL}/register`, {
    name,
    email,
    password,
    phone
  });
  return res.data; // { message, token, user }
}

export async function loginApi({ email, password }) {
  const res = await axios.post(`${API_URL}/login`, {
    email,
    password
  });
  return res.data; // { message, token, user }
}


