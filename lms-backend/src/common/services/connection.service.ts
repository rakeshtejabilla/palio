import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  typeOrmConfigLocal,
  typeOrmConfigCloud,
} from '../../config/typeorm.config';
import * as dns from 'dns';
import { promisify } from 'util';
import { ROLES_DATA } from '../../database/constants/roles.constant';
import { EventEmitter } from 'events';

@Injectable()
export class ConnectionService implements OnModuleInit {
  private readonly logger = new Logger(ConnectionService.name);
  private localDataSource: DataSource | null = null;
  private cloudDataSource: DataSource | null = null;
  private readonly isLocalServer: boolean;
  private readonly lookup = promisify(dns.lookup);
  private isOnline: boolean = false;
  private isCloudApiReachable: boolean = false;
  private readonly eventEmitter = new EventEmitter();

  constructor() {
    this.isLocalServer = process.env.IS_LOCAL_SERVER === 'true';
  }

  async onModuleInit() {
    this.logger.log(`IS_LOCAL_SERVER=${this.isLocalServer}`);
    this.logger.log('ConnectionService onModuleInit triggered');

    if (this.isLocalServer) {
      this.logger.log('Initializing local database connection...');
      await this.initializeLocalConnection();

      // Check online & cloud API status (no direct cloud DB connection in local mode)
      this.isOnline = await this.checkInternetConnection();
      this.isCloudApiReachable = await this.checkCloudApiReachability();
      this.logger.log(
        `Initial status: online=${this.isOnline}, cloudApiReachable=${this.isCloudApiReachable}`,
      );

      // Monitor online & cloud API status periodically
      setInterval(async () => {
        const previousCloudAvailable = this.isCloudApiReachable;
        this.isOnline = await this.checkInternetConnection();
        this.isCloudApiReachable = await this.checkCloudApiReachability();

        this.logger.log(
          `Periodic status check: online=${this.isOnline}, cloudApiReachable=${this.isCloudApiReachable}`,
        );

        if (!previousCloudAvailable && this.isCloudApiReachable) {
          this.logger.log('🟢 Cloud API reachable.');
          this.eventEmitter.emit('connectivityRestored', {
            timestamp: new Date(),
            cloudAvailable: true,
          });
        }

        if (previousCloudAvailable && !this.isCloudApiReachable) {
          this.logger.log('🔴 Cloud API unreachable.');
          this.eventEmitter.emit('connectivityLost', {
            timestamp: new Date(),
            cloudAvailable: false,
          });
        }

        if (previousCloudAvailable !== this.isCloudApiReachable) {
          this.logger.log(
            `☁️ Cloud availability changed: ${previousCloudAvailable} → ${this.isCloudApiReachable}`,
          );
          this.eventEmitter.emit('cloudAvailabilityChanged', {
            timestamp: new Date(),
            previouslyAvailable: previousCloudAvailable,
            currentlyAvailable: this.isCloudApiReachable,
            isOnline: this.isOnline,
          });
        }
      }, 30000); // Check every 30 seconds
    } else {
      this.logger.log('Initializing cloud database connection...');
      await this.initializeCloudConnection();
    }
  }

  public async checkInternetConnection(): Promise<boolean> {
    try {
      await this.lookup('google.com');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check whether the Cloud GraphQL API (CLOUD_SERVER_URL) is reachable over HTTP/HTTPS.
   * Used in local server mode instead of opening a direct cloud database connection.
   */
  public async checkCloudApiReachability(): Promise<boolean> {
    const rawUrl = process.env.CLOUD_SERVER_URL;
    if (!rawUrl) {
      this.isCloudApiReachable = false;
      return false;
    }

    const baseUrl = rawUrl
      .replace(/\/+$/, '')
      .replace('://localhost:', '://127.0.0.1:')
      .replace('://localhost/', '://127.0.0.1/');
    const graphqlUrl = baseUrl.endsWith('/graphql')
      ? baseUrl
      : `${baseUrl}/graphql`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    try {
      await fetch(graphqlUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: '{ __typename }' }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      this.isCloudApiReachable = true;
      return true;
    } catch {
      clearTimeout(timeoutId);
      this.isCloudApiReachable = false;
      return false;
    }
  }

  private async initializeLocalConnection(): Promise<void> {
    if (!this.localDataSource) {
      this.localDataSource = new DataSource(typeOrmConfigLocal);
      try {
        await this.localDataSource.initialize();
        this.logger.log('Local database connection initialized');
      } catch (error) {
        this.logger.error(
          `Failed to initialize local database: ${error.message}`,
        );
        throw error;
      }
    }
  }

  private async initializeCloudConnection(): Promise<void> {
    if (this.isLocalServer && !this.isOnline) {
      this.logger.warn(
        'Skipping cloud connection initialization: Offline mode',
      );
      return; // Do not attempt cloud connection when offline in local mode
    }

    // If cloud datasource doesn't exist or is not initialized
    if (!this.cloudDataSource || !this.cloudDataSource.isInitialized) {
      this.logger.log('Creating cloud database connection instance...');
      this.cloudDataSource = new DataSource(typeOrmConfigCloud);
      try {
        await this.cloudDataSource.initialize();
        this.logger.log('Cloud database connection initialized');

        // Seed cloud roles when connection is established in local mode
        if (this.isLocalServer) {
          await this.seedCloudRoles();
        }
      } catch (error) {
        this.logger.error(
          `Failed to initialize cloud database: ${error.message}`,
        );
        if (!this.isLocalServer) {
          // Only throw in cloud mode
          throw error;
        }
        // In local mode, just log the error
        this.cloudDataSource = null;
      }
    } else {
      this.logger.log('Cloud connection already initialized');
    }
  }

  private async seedCloudRoles(): Promise<void> {
    try {
      const CloudRole = (
        await import('../../database/entities/cloud/role.entity')
      ).Role;

      for (const role of ROLES_DATA) {
        const existingRole = await this.cloudDataSource
          .getRepository(CloudRole)
          .findOne({ where: { id: role.id } });

        if (!existingRole) {
          await this.cloudDataSource.getRepository(CloudRole).save(role);
        }
      }
      this.logger.log('✅ Cloud roles seeded successfully');
    } catch (error) {
      this.logger.error(`Failed to seed cloud roles: ${error.message}`);
    }
  }

  async getConnection(
    target: 'local' | 'cloud' = 'local',
  ): Promise<DataSource> {
    this.logger.log(`Getting connection for target: ${target}`);

    // In cloud mode, always return cloud connection
    if (!this.isLocalServer) {
      this.logger.log('Cloud mode detected. Returning cloud connection.');
      if (!this.cloudDataSource?.isInitialized) {
        await this.initializeCloudConnection();
      }
      return this.cloudDataSource;
    }

    // In local mode
    if (target === 'local') {
      this.logger.log('Local mode detected. Returning local connection.');
      if (!this.localDataSource?.isInitialized) {
        await this.initializeLocalConnection();
      }
      return this.localDataSource;
    }

    // If requesting cloud connection in local mode
    if (target === 'cloud') {
      this.logger.log(
        'Local mode detected. Checking internet connection for cloud access...',
      );

      // First check internet connection
      this.isOnline = await this.checkInternetConnection();
      if (!this.isOnline) {
        this.logger.error(
          'Cannot access cloud database: No internet connection',
        );
        throw new Error('Cannot access cloud database: No internet connection');
      }

      try {
        if (!this.cloudDataSource?.isInitialized) {
          await this.initializeCloudConnection();
        }
        return this.cloudDataSource;
      } catch (error) {
        this.logger.error(`Failed to access cloud database: ${error.message}`);
        throw error;
      }
    }

    throw new Error(`Invalid connection target: ${target}`);
  }

  public async disconnectCloudConnection(): Promise<void> {
    if (this.cloudDataSource) {
      await this.cloudDataSource.destroy();
      this.cloudDataSource = null;
      this.logger.log('Cloud database connection disconnected.');
    }
  }

  public isCloudAvailable(): boolean {
    if (this.isLocalServer) {
      return this.isCloudApiReachable;
    }
    return this.cloudDataSource?.isInitialized || false;
  }

  /**
   * Check if cloud module should be considered loaded/available
   * This considers both connection state and server configuration
   */
  public isCloudModuleAvailable(): boolean {
    if (!this.isLocalServer) {
      // In cloud mode, cloud module should always be available if connected
      return this.isCloudAvailable();
    } else {
      // In local mode, cloud sync is available whenever CLOUD_SERVER_URL is reachable
      return this.isCloudApiReachable;
    }
  }

  /**
   * Check if local module should be considered available
   */
  public isLocalModuleAvailable(): boolean {
    // Local module is available only in local server mode
    return this.isLocalServer && (this.localDataSource?.isInitialized || false);
  }

  /**
   * Get current connectivity and module status summary
   */
  public getStatusSummary(): {
    isLocalServer: boolean;
    isOnline: boolean;
    localAvailable: boolean;
    cloudAvailable: boolean;
    cloudModuleAvailable: boolean;
    scenario: string;
  } {
    const localAvailable = this.isLocalModuleAvailable();
    const cloudAvailable = this.isCloudAvailable();
    const cloudModuleAvailable = this.isCloudModuleAvailable();

    let scenario: string;
    if (this.isLocalServer && !this.isOnline) {
      scenario = 'Local server offline - local only';
    } else if (this.isLocalServer && this.isOnline) {
      scenario = 'Local server online - both local and cloud';
    } else if (!this.isLocalServer) {
      scenario = 'Cloud server - cloud only';
    } else {
      scenario = 'Unknown scenario';
    }

    return {
      isLocalServer: this.isLocalServer,
      isOnline: this.isOnline,
      localAvailable,
      cloudAvailable,
      cloudModuleAvailable,
      scenario,
    };
  }

  /**
   * Subscribe to connectivity events
   */
  public onConnectivityChange(
    event:
      | 'connectivityRestored'
      | 'connectivityLost'
      | 'cloudAvailabilityChanged',
    callback: (data: any) => void,
  ): void {
    this.eventEmitter.on(event, callback);
  }

  /**
   * Remove connectivity event listeners
   */
  public removeConnectivityListener(
    event:
      | 'connectivityRestored'
      | 'connectivityLost'
      | 'cloudAvailabilityChanged',
    callback: (data: any) => void,
  ): void {
    this.eventEmitter.removeListener(event, callback);
  }
}
