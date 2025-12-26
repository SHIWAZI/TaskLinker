import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
  Index,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { User } from './User';
export interface Service {
  id: string;
  name: string;
  url: string;
  userType: string;
  description?: string;
  estimatedTime?: number;
}

export interface Coverage {
  type: 'radius' | 'polygon';
  radius?: number; // km
  coordinates?: [number, number][];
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

  @Column(DataType.STRING)
  title?: string;
  @Column(DataType.STRING)
  url?: string;
  @Column(DataType.STRING)
  userType?: string;
  @Column(DataType.TEXT)
  bio?: string;

  @Column({ type: DataType.JSONB, defaultValue: [] })
  services!: Service[];

  @Column(DataType.JSONB)
  coverage?: Coverage;

  @Column({
    type: DataType.ENUM('available', 'busy', 'offline'),
    defaultValue: 'offline',
  })
  availability!: 'available' | 'busy' | 'offline';

  @Column({ type: DataType.FLOAT, defaultValue: 0 })
  rating!: number;

  @Column({ type: DataType.INTEGER, defaultValue: 0 })
  completedTasks!: number;

  @Column({ type: DataType.INTEGER, defaultValue: 0 })
  portfolioCount!: number;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}

export default ContractorProfile;
