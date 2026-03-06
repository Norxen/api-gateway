import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of, throwError } from 'rxjs';
import { AppService } from './app.service';

describe('AppService', () => {
  const configMock = {
    get: jest.fn((key: string) => {
      if (key === 'AUTH_SERVICE_URL') return 'http://auth:3001';
      if (key === 'INTERNAL_SERVICE_KEY') return 'internal-key';
      return undefined;
    }),
  } as unknown as ConfigService;

  it('forwards login to internal auth route', async () => {
    const httpMock = {
      post: jest.fn().mockReturnValue(of({ data: { access_token: 'abc' } })),
    } as unknown as HttpService;

    const service = new AppService(httpMock, configMock);
    const result = await service.login({ username: 'john', password: 'changeme' });

    expect(result).toEqual({ access_token: 'abc' });
    expect(httpMock.post).toHaveBeenCalledWith(
      'http://auth:3001/internal/auth/login',
      { username: 'john', password: 'changeme' },
      { headers: { 'x-internal-service-key': 'internal-key' } },
    );
  });

  it('maps upstream 401 to unauthorized', async () => {
    const httpMock = {
      post: jest.fn().mockReturnValue(
        throwError(() => ({ response: { status: 401 } })),
      ),
    } as unknown as HttpService;

    const service = new AppService(httpMock, configMock);

    await expect(
      service.login({ username: 'john', password: 'bad' }),
    ).rejects.toMatchObject({ status: 401 });
  });
});