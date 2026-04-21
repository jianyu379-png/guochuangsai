import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: '/',
  timeout: 15000,
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

request.interceptors.response.use(
  (res) => {
    const { code, message: msg, data } = res.data || {};
    if (code !== 0) {
      message.error(msg || '请求失败');
      return Promise.reject(res.data);
    }
    return data;
  },
  (err) => {
    message.error(err?.message || '网络异常');
    return Promise.reject(err);
  },
);

export default request;
