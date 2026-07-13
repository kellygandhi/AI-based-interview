import axiosClient from './axiosClient';

export const uploadResume = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('resume', file);
  return axiosClient.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
};

export const listResumes = () => axiosClient.get('/resumes');

export const getResume = (id) => axiosClient.get(`/resumes/${id}`);

export const deleteResume = (id) => axiosClient.delete(`/resumes/${id}`);
