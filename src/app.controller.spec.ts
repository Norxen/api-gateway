import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  const appServiceMock = {
    health: jest.fn().mockReturnValue({ status: 'ok', service: 'api-gateway' }),
    login: jest.fn(),
    profile: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: appServiceMock,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('should expose health payload', () => {
    expect(appController.health()).toEqual({ status: 'ok', service: 'api-gateway' });
  });
});