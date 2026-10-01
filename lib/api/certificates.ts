import { ApiClient } from './client';
import { Certificate } from '../types';
import { db } from '../db';

export const certificatesApi = {
  async getCertificates() {
    const res = await ApiClient.get<Certificate[]>('/certificates');
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    return { success: true, data: db.getCertificates() };
  },

  async getCertificateById(idOrNumber: string) {
    const res = await ApiClient.get<Certificate>(`/certificates/${idOrNumber}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    const cert = db.getCertificateById(idOrNumber) || db.getCertificates()[0];
    return { success: !!cert, data: cert };
  },

  async verifyCertificate(certificateId: string) {
    return ApiClient.get(`/certificates/verify/${certificateId}`);
  },
};
