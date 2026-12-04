import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConnectionService } from '../common/services/connection.service';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private localDataSource: DataSource;
  private cloudDataSource: DataSource;
  private readonly isLocalServer: boolean;

  constructor(private readonly connectionService: ConnectionService) {
    this.isLocalServer = process.env.IS_LOCAL_SERVER === 'true';
  }

  async onModuleInit() {
    if (this.isLocalServer) {
      // In local mode, always initialize local connection
      this.localDataSource =
        await this.connectionService.getConnection('local');
      try {
        await this.localDataSource.manager.query('SELECT 1');
        this.logger.log('Local database connection established');
      } catch (error) {
        this.logger.error(`Local database connection failed: ${error.message}`);
        throw error;
      }
    } else {
      // In cloud mode, only initialize cloud connection
      this.cloudDataSource =
        await this.connectionService.getConnection('cloud');
      try {
        await this.cloudDataSource.manager.query('SELECT 1');
        this.logger.log('Cloud database connection established');
      } catch (error) {
        this.logger.error(`Cloud database connection failed: ${error.message}`);
        throw error;
      }
    }
  }

  async getDataSource(target: 'local' | 'cloud' = null): Promise<DataSource> {
    // If no target specified, use default based on mode
    if (!target) {
      target = this.isLocalServer ? 'local' : 'cloud';
    }

    try {
      // Get the appropriate connection from the service
      return await this.connectionService.getConnection(target);
    } catch (error) {
      this.logger.error(`Failed to get ${target} connection: ${error.message}`);
      throw error;
    }
  }

  async switchToCloudIfAvailable(): Promise<void> {
    if (!this.isLocalServer) {
      this.logger.warn('Cloud connection is already the primary connection.');
      return;
    }

    this.logger.log('Attempting to switch to cloud connection...');
    const isOnline = await this.connectionService.checkInternetConnection();
    if (!isOnline) {
      this.logger.warn('Cannot switch to cloud: No internet connection.');
      return;
    }

    try {
      this.cloudDataSource =
        await this.connectionService.getConnection('cloud');
      this.logger.log('Successfully switched to cloud connection.');
    } catch (error) {
      this.logger.error(
        `Failed to switch to cloud connection: ${error.message}`,
      );
    }
  }

  async disconnectFromCloud(): Promise<void> {
    if (!this.isLocalServer) {
      this.logger.warn('Cannot disconnect from cloud in cloud-only mode.');
      return;
    }

    this.logger.log('Disconnecting from cloud connection...');
    await this.connectionService.disconnectCloudConnection();
    this.cloudDataSource = null;
    this.logger.log('Cloud connection disconnected.');
  }

  isCloudAvailable(): boolean {
    return this.connectionService.isCloudAvailable();
  }
}
