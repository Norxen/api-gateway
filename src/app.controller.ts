import { Body, Controller, Get, Headers, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppService } from './app.service';
import { LoginRequestDto } from './dto/login-request.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';

@Controller()
export class AppController {
  constructor(private readonly gw: AppService) {}

  @Get('health')
  health() {
    return this.gw.health();
  }

  @Post('auth/login')
  login(@Body() body: LoginRequestDto): Promise<LoginResponseDto> {
    return this.gw.login(body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  profile(
    @Headers('authorization') authorization: string,
  ): Promise<ProfileResponseDto> {
    return this.gw.profile(authorization);
  }
}