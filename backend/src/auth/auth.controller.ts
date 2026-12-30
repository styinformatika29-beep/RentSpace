
import {
  Controller,
  Post,
  Body,
  BadRequestException,
} from '@nestjs/common';

import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  // Registrasi pelanggan
  @Post('register')
  register(
    @Body()
    data: {
      name: string;
      email: string;
      password: string;
    },
  ) {
    if (!data.name || !data.email || !data.password) {
      throw new BadRequestException(
        'Nama, email, dan password wajib diisi',
      );
    }

    if (data.password.length < 8) {
      throw new BadRequestException(
        'Password minimal 8 karakter',
      );
    }

    return this.authService.register({
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
    });
  }

  // Login pengguna
  @Post('login')
  login(
    @Body()
    data: {
      email: string;
      password: string;
    },
  ) {
    if (!data.email || !data.password) {
      throw new BadRequestException(
        'Email dan password wajib diisi',
      );
    }

    return this.authService.login(
      data.email.trim().toLowerCase(),
      data.password,
    );
  }
}
