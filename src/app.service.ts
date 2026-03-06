import {
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { LoginRequestDto } from './dto/login-request.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';

@Injectable()
export class AppService {
  private readonly authUrl: string;
  private readonly internalServiceKey: string;

  constructor(
    private readonly http: HttpService,
    cfg: ConfigService,
  ) {
    this.authUrl = cfg.get<string>('AUTH_SERVICE_URL') ?? 'http://localhost:3001';
    this.internalServiceKey = cfg.get<string>('INTERNAL_SERVICE_KEY') ?? '';

    if (!this.internalServiceKey) {
      throw new InternalServerErrorException('INTERNAL_SERVICE_KEY is not configured');
    }
  }

  health() {
    return { status: 'ok', service: 'api-gateway' };
  }

  async login(body: LoginRequestDto): Promise<LoginResponseDto> {
    try {
      const res$ = this.http.post<LoginResponseDto>(
        `${this.authUrl}/internal/auth/login`,
        body,
        { headers: this.internalHeaders() },
      );

      return (await firstValueFrom(res$)).data;
    } catch (error) {
      this.rethrowUpstream(error);
    }
  }

  async profile(authorization: string): Promise<ProfileResponseDto> {
    try {
      const res$ = this.http.get<ProfileResponseDto>(
        `${this.authUrl}/internal/auth/profile`,
        {
          headers: {
            ...this.internalHeaders(),
            authorization,
          },
        },
      );

      return (await firstValueFrom(res$)).data;
    } catch (error) {
      this.rethrowUpstream(error);
    }
  }

  private internalHeaders(): Record<string, string> {
    return {
      'x-internal-service-key': this.internalServiceKey,
    };
  }

  private rethrowUpstream(error: unknown): never {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;

    if (status === HttpStatus.UNAUTHORIZED) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    if (status === HttpStatus.FORBIDDEN) {
      throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
    }

    if (status && status >= 500) {
      throw new ServiceUnavailableException('Upstream auth service unavailable');
    }

    if (!status) {
      throw new ServiceUnavailableException('Auth service unreachable');
    }

    throw new HttpException('Bad request', HttpStatus.BAD_REQUEST);
  }
}