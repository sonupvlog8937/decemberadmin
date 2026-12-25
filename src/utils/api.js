import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "";

const getAuthHeaders = (contentType) => {
  const token = localStorage.getItem("accessToken");
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (contentType) headers["Content-Type"] = contentType;
  return headers;
};

export const postData = async (url, formData) => {
  try {
    const response = await fetch(apiUrl + url, {
      method: "POST",
      headers: getAuthHeaders("application/json"),
      body: JSON.stringify(formData),
    });

    const data = await response.json();
    if (response.ok) return data;
    return { ...data, status: response.status };
  } catch (error) {
    console.error("POST error:", error);
    return { error: true, success: false, message: error?.message || "Network error" };
  }
};

export const fetchDataFromApi = async (url, options = {}) => {
  try {
    const { data } = await axios.get(apiUrl + url, {
      headers: getAuthHeaders("application/json"),
      ...(options?.withCredentials ? { withCredentials: true } : {}),
    });
    return data;
  } catch (error) {
    console.error("GET error:", url, error?.response?.status || error?.message);
    return error?.response?.data || {
      error: true,
      success: false,
      status: error?.response?.status,
      message: error?.message || "Request failed",
      response: error?.response,
    };
  }
};

export const uploadImage = async (url, updatedData) => {
  try {
    return await axios.put(apiUrl + url, updatedData, {
      headers: getAuthHeaders(),
    });
  } catch (error) {
    return error?.response || { data: { error: true, success: false, message: error?.message || "Upload failed" } };
  }
};

export const uploadImages = async (url, formData) => {
  try {
    return await axios.post(apiUrl + url, formData, {
      headers: getAuthHeaders(),
    });
  } catch (error) {
    return error?.response || { data: { error: true, success: false, message: error?.message || "Upload failed" } };
  }
};

export const patchData = async (url, updatedData) => {
  try {
    return await axios.patch(apiUrl + url, updatedData, {
      headers: getAuthHeaders("application/json"),
    });
  } catch (error) {
    return error?.response || { data: { error: true, success: false, message: error?.message || "Update failed" } };
  }
};

export const editData = async (url, updatedData) => {
  try {
    return await axios.put(apiUrl + url, updatedData, {
      headers: getAuthHeaders("application/json"),
    });
  } catch (error) {
    return (
      error?.response || {
        data: {
          success: false,
          error: true,
          message: error?.message || "Request failed",
        },
      }
    );
  }
};

export const deleteImages = async (url) => {
  try {
    const { data } = await axios.delete(apiUrl + url, {
      headers: getAuthHeaders("application/json"),
    });
    return data;
  } catch (error) {
    return error?.response?.data || { error: true, success: false, message: error?.message || "Delete failed" };
  }
};

export const deleteData = async (url) => {
  try {
    const { data } = await axios.delete(apiUrl + url, {
      headers: getAuthHeaders("application/json"),
    });
    return data;
  } catch (error) {
    return error?.response?.data || { error: true, success: false, message: error?.message || "Delete failed" };
  }
};

export const deleteMultipleData = async (url, payload) => {
  try {
    // Support both `{ data: { ids: [...] } }` and raw `{ ids: [...] }`
    const body = payload?.data !== undefined ? payload.data : payload;
    const { data } = await axios.delete(apiUrl + url, {
      headers: getAuthHeaders("application/json"),
      data: body,
    });
    return data;
  } catch (error) {
    return error?.response?.data || { error: true, success: false, message: error?.message || "Bulk delete failed" };
  }
};
