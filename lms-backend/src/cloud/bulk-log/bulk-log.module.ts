import { BadRequestException, DynamicModule, Injectable, Module, UseGuards } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Args, Context, Field, InputType, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { BulkOperationLog } from '../../database/entities/cloud/bulk-operation-log.entity';
import { User } from '../../database/entities/cloud/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { RequestWithUser } from '../../common/types';

const OPERATIONS = ['import', 'export'];
const STATUSES = ['completed', 'failed'];

@InputType()
export class RecordBulkOperationInput {
  @Field()
  @IsIn(OPERATIONS)
  operation: string;

  @Field()
  @IsString()
  @MaxLength(60)
  data_type: string;

  @Field()
  @IsIn(STATUSES)
  status: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  record_count: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  total_count?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  file_name?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  file_format?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  target?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  error_message?: string;
}

@Injectable()
export class BulkLogService {
  constructor(
    @InjectRepository(BulkOperationLog, 'cloud')
    private readonly logs: Repository<BulkOperationLog>,
    @InjectRepository(User, 'cloud')
    private readonly users: Repository<User>,
  ) {}

  async record(input: RecordBulkOperationInput, userId: string): Promise<BulkOperationLog> {
    if (!OPERATIONS.includes(input.operation) || !STATUSES.includes(input.status)) {
      throw new BadRequestException('Unknown operation or status');
    }
    const user = await this.users.findOne({ where: { id: userId } });
    const name = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '';
    return this.logs.save(
      this.logs.create({
        ...input,
        user_id: user?.id ?? null,
        user_name: name || user?.email || null,
      }),
    );
  }

  /** Newest first */
  list(operation?: string, limit = 50): Promise<BulkOperationLog[]> {
    if (operation && !OPERATIONS.includes(operation)) {
      throw new BadRequestException('operation must be import or export');
    }
    return this.logs.find({
      where: operation ? { operation } : {},
      order: { created_at: 'DESC' },
      take: Math.min(Math.max(limit || 50, 1), 200),
    });
  }
}

@Resolver()
@CloudResolver()
export class BulkLogResolver {
  constructor(private readonly service: BulkLogService) {}

  @Mutation(() => BulkOperationLog, { name: 'recordBulkOperation' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  recordBulkOperation(
    @Args('input') input: RecordBulkOperationInput,
    @Context('req') req: RequestWithUser,
  ): Promise<BulkOperationLog> {
    return this.service.record(input, req.user.id);
  }

  @Query(() => [BulkOperationLog], { name: 'bulkOperationLogs' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  bulkOperationLogs(
    @Args('operation', { nullable: true }) operation?: string,
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ): Promise<BulkOperationLog[]> {
    return this.service.list(operation, limit ?? 50);
  }
}

/** Shared Bulk Import / Bulk Export history (cloud only) */
@Module({})
export class BulkLogModule {
  static forRoot(hasCloudConnection = false): DynamicModule {
    if (!hasCloudConnection) return { module: BulkLogModule };
    return {
      module: BulkLogModule,
      imports: [TypeOrmModule.forFeature([BulkOperationLog, User], 'cloud')],
      providers: [BulkLogService, BulkLogResolver],
    };
  }
}
