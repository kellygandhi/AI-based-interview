import axiosClient from './axiosClient';

// The report endpoint is JWT-protected, so it can't be a plain <a href>.
// Fetch it as a blob (auth header attached by the axios interceptor) and
// trigger a client-side download.
export const downloadInterviewReport = async (interviewId) => {
  const response = await axiosClient.get(`/reports/${interviewId}/pdf`, {
    responseType: 'blob',
  });

  const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `mockmate-report-${interviewId}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};
