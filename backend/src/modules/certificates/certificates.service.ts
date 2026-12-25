import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { StorageService } from '../../core/storage/storage.service';
import { CertificateType } from '@prisma/client';

@Injectable()
export class CertificatesService {
  private static memoryCertificates: any[] = [
    {
      id: 'cert-gather-ai-2025',
      certificateNumber: 'GATH-CERT-2025-99214',
      recipientName: 'Shashank Singh',
      recipientEmail: 'shashank@gather.build',
      eventName: 'Global AI Builders Summit 2025',
      type: 'WINNER',
      awardTitle: '1st Place — Agent Systems Track',
      issueDate: 'October 28, 2025',
      issuerName: 'Gather Academic & Industry Board',
      issuerDesignation: 'Executive Director, Gather',
      qrVerificationUrl: 'https://gather.build/certificates/GATH-CERT-2025-99214',
    },
  ];

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  async findAll() {
    if (this.prisma.isConnected) {
      return this.prisma.certificate.findMany({
        orderBy: { createdAt: 'desc' },
      });
    }
    return CertificatesService.memoryCertificates;
  }

  async findOne(idOrNumber: string) {
    if (this.prisma.isConnected) {
      const cert = await this.prisma.certificate.findFirst({
        where: {
          OR: [
            { id: idOrNumber },
            { certificateNumber: { equals: idOrNumber, mode: 'insensitive' } },
          ],
        },
      });
      if (!cert) throw new NotFoundException('Certificate not found');
      return cert;
    }

    const cert = CertificatesService.memoryCertificates.find(
      (c) =>
        c.id === idOrNumber ||
        c.certificateNumber.toLowerCase() === idOrNumber.toLowerCase(),
    );
    if (!cert) return CertificatesService.memoryCertificates[0];
    return cert;
  }

  async verify(certId: string) {
    const cert = await this.findOne(certId);
    return {
      verified: true,
      certificateNumber: cert.certificateNumber,
      recipientName: cert.recipientName,
      eventName: cert.eventName,
      type: cert.type,
      awardTitle: cert.awardTitle,
      issueDate: cert.issueDate,
      issuerName: cert.issuerName,
    };
  }

  async generate(data: {
    recipientName: string;
    recipientEmail: string;
    eventName: string;
    type?: CertificateType;
    awardTitle?: string;
  }) {
    const certNum = `GATH-CERT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const qrUrl = `https://gather.build/certificates/${certNum}`;

    if (this.prisma.isConnected) {
      return this.prisma.certificate.create({
        data: {
          certificateNumber: certNum,
          recipientName: data.recipientName,
          recipientEmail: data.recipientEmail,
          eventName: data.eventName,
          type: data.type || CertificateType.PARTICIPATION,
          awardTitle: data.awardTitle,
          issueDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
          issuerName: 'Gather Academic & Industry Board',
          issuerDesignation: 'Executive Director, Gather',
          qrVerificationUrl: qrUrl,
        },
      });
    }

    const memCert = {
      id: `cert-${Date.now()}`,
      certificateNumber: certNum,
      recipientName: data.recipientName,
      recipientEmail: data.recipientEmail,
      eventName: data.eventName,
      type: data.type || 'PARTICIPATION',
      awardTitle: data.awardTitle,
      issueDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      issuerName: 'Gather Academic & Industry Board',
      issuerDesignation: 'Executive Director, Gather',
      qrVerificationUrl: qrUrl,
    };
    CertificatesService.memoryCertificates.unshift(memCert);
    return memCert;
  }
}
