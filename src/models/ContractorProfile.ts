import {
  Table, Column, Model, DataType, PrimaryKey, ForeignKey, BelongsTo, CreatedAt, UpdatedAt, Index
} from 'sequelize-typescript';
import { User } from './User';
import { v4 as uuidv4 } from 'uuid';

export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  estimatedTime?: number;
}

export interface Coverage {
  type: 'radius' | 'polygon';
  radius?: number; // in km
  coordinates?: number[][];
}

@Table({ tableName: 'contractor_profiles' })
export class ContractorProfile extends Model<ContractorProfile> {
  @PrimaryKey
  @Column({ type: DataType.UUID, defaultValue: () => uuidv4() })
  id!: string;

  @ForeignKey(() => User)
  @Index
  @Column({ type: DataType.UUID, allowNull: false, unique: true })
  userId!: string;

  @BelongsTo(() => User)
  user!: User;

  @Column({ type: DataType.JSONB, defaultValue: [] })
  services!: Service[];

  @Column({ type: DataType.JSONB })
  coverage?: Coverage;

  @Column({ type: DataType.ENUM('available', 'busy', 'offline'), defaultValue: 'offline' })
  availability!: 'available' | 'busy' | 'offline';

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}

export default ContractorProfile;
