import axios from 'axios';
import { API_URL } from '../utils/constants';

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

export const getErrorMessage = (e) =>
  e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server right now.' : e?.message) || 'Something went wrong';

export default api;
