import { Injectable, OnApplicationBootstrap, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Role as LocalRole } from './entities/local/role.entity';
import { Role as CloudRole } from './entities/cloud/role.entity';
import { InjectDataSource } from '@nestjs/typeorm';
import { ROLES_DATA } from './constants/roles.constant';

@Injectable()
export class RolesSeeder implements OnApplicationBootstrap {
  private readonly isLocalServer: boolean;

  constructor(
    @Optional() @InjectDataSource('local') private localDS: DataSource,
    @Optional() @InjectDataSource('cloud') private cloudDS: DataSource,
  ) {
    this.isLocalServer = process.env.IS_LOCAL_SERVER === 'true';
  }

  async onApplicationBootstrap() {
    try {
      // Only seed local DB when IS_LOCAL_SERVER=true
      if (this.isLocalServer && this.localDS) {
        for (const role of ROLES_DATA) {
          const existingLocalRole = await this.localDS
            .getRepository(LocalRole)
            .findOne({ where: { id: role.id } });

          if (!existingLocalRole) {
            await this.localDS.getRepository(LocalRole).save(role);
          }
        }
        console.log('✅ Local roles seeded successfully');
      }

      // Only seed cloud DB when IS_LOCAL_SERVER=false
      if (!this.isLocalServer && this.cloudDS) {
        for (const role of ROLES_DATA) {
          const existingCloudRole = await this.cloudDS
            .getRepository(CloudRole)
            .findOne({ where: { id: role.id } });

          if (!existingCloudRole) {
            await this.cloudDS.getRepository(CloudRole).save(role);
          }
        }
        console.log('✅ Cloud roles seeded successfully');
      }
    } catch (error) {
      console.error('Error seeding roles:', error);
      throw error;
    }
  }
}
