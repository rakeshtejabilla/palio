import {
  ForbiddenException,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { User } from '../../database/entities/cloud/user.entity';
import { Role } from '../../database/entities/cloud/role.entity';
import { School } from '../../database/entities/cloud/school.entity';
import { CreateSuperAdminInput } from './dto/create-super-admin.input';
import { CreateSchoolAdminInput } from './dto/create-school-admin.input';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import {
  generateNextLoginId,
  generateUniqueSchoolCode,
} from '../../common/utils/login-id.util';

@Injectable()
export class UserService implements OnModuleInit {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User, 'cloud') private userRepo: Repository<User>,
    @InjectRepository(Role, 'cloud') private roleRepo: Repository<Role>,
    @InjectRepository(School, 'cloud') private schoolRepo: Repository<School>,
    @InjectDataSource('cloud') private cloudDataSource: DataSource,
  ) {}

  async onModuleInit() {
    await this.backfillLoginIds();
  }

  async backfillLoginIds(): Promise<void> {
    try {
      const usersWithoutId = await this.userRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.school', 'school')
        .leftJoinAndSelect('user.role', 'role')
        .where('user.login_id IS NULL')
        .andWhere('user.school_id IS NOT NULL')
        .orderBy('user.created_at', 'ASC')
        .getMany();

      for (const u of usersWithoutId) {
        if (!u.school || !u.role) continue;
        let schoolCode = u.school.school_code;
        if (!schoolCode) {
          const allSchools = await this.schoolRepo.find();
          const codes = allSchools
            .map((s) => s.school_code)
            .filter(Boolean) as string[];
          schoolCode = generateUniqueSchoolCode(u.school.name, codes);
          await this.schoolRepo.update(
            { id: u.school.id },
            { school_code: schoolCode },
          );
          u.school.school_code = schoolCode;
        }
        const loginId = await generateNextLoginId(
          this.cloudDataSource,
          u.school.id,
          schoolCode,
          u.role.name,
        );
        await this.userRepo.update({ id: u.id }, { login_id: loginId });
        this.logger.log(`Backfilled cloud login_id=${loginId} for ${u.email}`);
      }
    } catch (err) {
      this.logger.warn(`Could not backfill cloud login_ids: ${err.message}`);
    }
  }

  async findAll(authUser?: any, role?: string): Promise<User[]> {
    const query = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.role', 'role');

    // If context user is provided, filter by school or other logic as needed
    if (authUser) {
      if (authUser.school_id) {
        query.andWhere('user.school_id = :schoolId', {
          schoolId: authUser.school_id,
        });
      }
      // Teachers only see students
      if (authUser.role && authUser.role.toLowerCase() === 'teacher') {
        query.andWhere('role.name = :roleName', { roleName: 'student' });
      }
    }

    // If a specific role is requested, filter by that role only
    if (role) {
      query.andWhere('role.name = :roleName', {
        roleName: role.toLowerCase(),
      });
    }

    return query.getMany();
  }

  async findByEmail(email: string): Promise<User | null> {
    if (!email) return null;
    const cleanEmail = email.trim().toLowerCase();
    return this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.school', 'school')
      .where('LOWER(user.email) = LOWER(:email)', { email: cleanEmail })
      .getOne();
  }

  async createUser(
    email: string,
    first_name: string,
    last_name: string,
    password: string,
    schoolId: string,
    roleId: number,
  ): Promise<User> {
    const school = await this.schoolRepo.findOneBy({ id: schoolId });
    const role = await this.roleRepo.findOneBy({ id: roleId });
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepo.create({
      email,
      first_name,
      last_name,
      password: hashedPassword,
      school,
      role,
    });
    return this.userRepo.save(user);
  }

  // Platformadmin creates Superadmin (no school required)
  async isSetupRequired(): Promise<boolean> {
    const count = await this.userRepo
      .createQueryBuilder('user')
      .leftJoin('user.role', 'role')
      .where('role.name = :roleName', { roleName: 'superadmin' })
      .andWhere('user.deleted_at IS NULL')
      .getCount();
    return count === 0;
  }

  async setupInitialSuperAdmin(input: CreateSuperAdminInput): Promise<User> {
    const setupRequired = await this.isSetupRequired();
    if (!setupRequired) {
      throw new Error(
        'Initial setup already completed. A Super Admin already exists.',
      );
    }
    return this.createSuperAdmin(input);
  }

  async createSuperAdmin(input: CreateSuperAdminInput): Promise<User> {
    const role = await this.roleRepo.findOne({ where: { name: 'superadmin' } });
    if (!role) {
      throw new Error('superadmin role not found');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = this.userRepo.create({
      email: input.email,
      first_name: input.first_name,
      last_name: input.last_name,
      password: hashedPassword,
      universal_id: uuidv4(),
      school: null, // Superadmin is not tied to a specific school
      role,
    });

    return this.userRepo.save(user);
  }

  // Super Admin creates School Admin
  async createSchoolAdmin(input: CreateSchoolAdminInput): Promise<User> {
    const role = await this.roleRepo.findOne({
      where: { name: 'admin' },
    });
    const school = await this.schoolRepo.findOneBy({
      id: input.school_id,
    });

    if (!role) {
      throw new Error('admin role not found');
    }
    if (!school) {
      throw new Error('School not found');
    }

    if (!school.school_code) {
      const allSchools = await this.schoolRepo.find({ select: ['school_code'] });
      const codes = allSchools
        .map((s) => s.school_code)
        .filter(Boolean) as string[];
      school.school_code = generateUniqueSchoolCode(school.name, codes);
      await this.schoolRepo.save(school);
    }

    const loginId = await generateNextLoginId(
      this.cloudDataSource,
      school.id,
      school.school_code,
      'admin',
    );

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = this.userRepo.create({
      email: input.email,
      first_name: input.first_name,
      last_name: input.last_name,
      password: hashedPassword,
      school,
      role,
      universal_id: uuidv4(),
      login_id: loginId,
    });

    return this.userRepo.save(user);
  }

  /**
   * The account someone is logging in to. School admins, teachers and
   * students log in with their login ID only; the super admin (who has no
   * login ID) logs in with their email.
   */
  async findByIdentifier(identifier: string): Promise<User | null> {
    if (!identifier) return null;
    const clean = identifier.trim();

    const byLoginId = await this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.school', 'school')
      .where('LOWER(user.login_id) = LOWER(:id)', { id: clean })
      .getOne();

    if (byLoginId) return byLoginId;

    return this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.school', 'school')
      .where('LOWER(user.email) = LOWER(:email)', { email: clean })
      .andWhere("role.name = 'superadmin'")
      .getOne();
  }

  async updateStatus(id: string, isActive: boolean): Promise<User> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new Error('User not found');
    user.is_active = isActive;
    user.sync_status = 'pending'; // send to the school's local server
    user.updated_at = new Date();
    return this.userRepo.save(user);
  }

  async updateUser(input: {
    id: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    password?: string;
    role_name?: string;
    school_id?: string;
    is_active?: boolean;
  }): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id: input.id },
      relations: ['role', 'school'],
    });
    if (!user) throw new Error('User not found');

    if (input.first_name !== undefined) user.first_name = input.first_name;
    if (input.last_name !== undefined) user.last_name = input.last_name;
    if (input.email !== undefined) user.email = input.email;
    if (input.is_active !== undefined) user.is_active = input.is_active;

    if (input.password) {
      user.password = await bcrypt.hash(input.password, 10);
    }

    if (input.role_name) {
      const role = await this.roleRepo.findOne({ where: { name: input.role_name.toLowerCase() } });
      if (role) user.role = role;
    }

    if (input.school_id !== undefined) {
      if (input.school_id) {
        const school = await this.schoolRepo.findOneBy({ id: input.school_id });
        user.school = school;
      } else {
        user.school = null;
      }
    }

    user.sync_status = 'pending'; // send to the school's local server
    user.updated_at = new Date();

    return this.userRepo.save(user);
  }

  /** Deletes all of them or none. Super admins are never deleted this way. */
  async deleteUsers(ids: string[]): Promise<number> {
    if (!ids.length) return 0;
    const users = await this.userRepo.find({
      where: { id: In(ids) },
      relations: ['role'],
    });
    if (users.some((u) => u.role?.name?.toLowerCase() === 'superadmin')) {
      throw new ForbiddenException('Super admin accounts cannot be deleted');
    }
    const result = await this.userRepo.delete({ id: In(ids) });
    return result.affected ?? 0;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await this.userRepo.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  async createGenericUser(input: {
    email: string;
    first_name: string;
    last_name: string;
    password: string;
    role_name: string;
    school_id?: string;
  }): Promise<User> {
    const role = await this.roleRepo.findOne({
      where: { name: input.role_name.toLowerCase() },
    });
    if (!role) throw new Error(`Role ${input.role_name} not found`);

    let school: School | null = null;
    if (input.school_id) {
      school = await this.schoolRepo.findOneBy({ id: input.school_id });
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);
    const user = this.userRepo.create({
      email: input.email,
      first_name: input.first_name,
      last_name: input.last_name,
      password: hashedPassword,
      school,
      role,
      universal_id: uuidv4(),
      is_active: true,
      is_verified: true,
    });
    const saved = await this.userRepo.save(user);
    // School accounts log in with a login ID: give one now, not at the next restart
    if (school && role.name !== 'superadmin') await this.backfillLoginIds();
    return (await this.userRepo.findOneBy({ id: saved.id })) ?? saved;
  }
}
