import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CertificatesService } from './certificates.service';

@ApiTags('certificates')
@Controller('certificates')
export class CertificatesController {
  constructor(private certificatesService: CertificatesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all issued certificates' })
  async findAll() {
    return this.certificatesService.findAll();
  }

  @Get('verify/:certificateId')
  @ApiOperation({ summary: 'Publicly verify authenticity of a certificate' })
  async verify(@Param('certificateId') certificateId: string) {
    return this.certificatesService.verify(certificateId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get certificate details by ID or certificate number' })
  async findOne(@Param('id') id: string) {
    return this.certificatesService.findOne(id);
  }

  @Post('generate')
  @ApiOperation({ summary: 'Generate verified digital credential certificate' })
  async generate(@Body() body: any) {
    return this.certificatesService.generate(body);
  }
}
