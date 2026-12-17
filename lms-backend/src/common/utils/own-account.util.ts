import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User as CloudUser } from '../../database/entities/cloud/user.entity';
import { User as LocalUser } from '../../database/entities/local/user.entity';
import { UpdateMyAccountInput } from '../dto/update-my-account.input';

export async function findOwnAccount<T extends LocalUser | CloudUser>(
  repo: Repository<T>,
  userId: string,
): Promise<T> {
  const user = await repo.findOne({
    where: { id: userId } as any,
    relations: ['role', 'school'],
  });
  if (!user || user.deleted_at || !user.is_active) {
    throw new NotFoundException('User not found');
  }
  return user;
}

/** Change the name, phone number and/or password of the logged-in user; same on both servers */
export async function updateOwnAccount<T extends LocalUser | CloudUser>(
  repo: Repository<T>,
  userId: string,
  input: UpdateMyAccountInput,
): Promise<T> {
  const user = await findOwnAccount(repo, userId);

  const changes: Partial<LocalUser> = {};
  if (input.first_name != null) {
    changes.first_name = input.first_name.trim();
    if (!changes.first_name) {
      throw new BadRequestException('First name is required');
    }
  }
  if (input.last_name != null) changes.last_name = input.last_name.trim();
  if (input.phone_number !== undefined) {
    changes.phone_number = input.phone_number || null;
  }
  if (input.new_password) {
    const matches = await bcrypt.compare(
      input.current_password ?? '',
      user.password,
    );
    if (!matches) {
      throw new BadRequestException('Current password is incorrect');
    }
    changes.password = await bcrypt.hash(input.new_password, 10);
  }
  if (!Object.keys(changes).length) return user;

  // Pending, so that the change is synced to the other server
  Object.assign(changes, { sync_status: 'pending', updated_at: new Date() });
  await repo.update(user.id, changes as any);
  return Object.assign(user, changes);
}
