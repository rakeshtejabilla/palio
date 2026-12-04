import { Injectable, OnApplicationBootstrap, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BloomsTaxonomy as LocalBloomsTaxonomy } from './entities/local/blooms-taxonomy.entity';
import { CloudBloomsTaxonomy } from './entities/cloud/blooms-taxonomy.entity';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class BloomsTaxonomySeeder implements OnApplicationBootstrap {
  constructor(
    @Optional() @InjectDataSource('local') private localDS: DataSource,
    @Optional() @InjectDataSource('cloud') private cloudDS: DataSource,
  ) {}

  async onApplicationBootstrap() {
    const bloomsLevels = [
      { id: 1, name: 'remember' },
      { id: 2, name: 'understand' },
      { id: 3, name: 'apply' },
      { id: 4, name: 'analyze' },
      { id: 5, name: 'evaluate' },
      { id: 6, name: 'create' },
    ];

    try {
      // Local DB seeding
      if (this.localDS) {
        for (const level of bloomsLevels) {
          const existingLevel = await this.localDS
            .getRepository(LocalBloomsTaxonomy)
            .findOne({ where: { id: level.id } });

          if (!existingLevel) {
            await this.localDS.getRepository(LocalBloomsTaxonomy).save(level);
          }
        }
        console.log('✅ Local Blooms Taxonomy seeded successfully');
      }

      // Cloud DB seeding
      if (this.cloudDS) {
        for (const level of bloomsLevels) {
          const existingLevel = await this.cloudDS
            .getRepository(CloudBloomsTaxonomy)
            .findOne({ where: { id: level.id } });

          if (!existingLevel) {
            await this.cloudDS.getRepository(CloudBloomsTaxonomy).save(level);
          }
        }
        console.log('✅ Cloud Blooms Taxonomy seeded successfully');
      }
    } catch (error) {
      console.error('Error seeding Blooms Taxonomy:', error);
    }
  }
}
