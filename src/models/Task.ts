import {
  Table, Column, Model, DataType, PrimaryKey, ForeignKey, BelongsTo, CreatedAt, UpdatedAt, Index
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { User } from './User';

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface Escrow {
  amount: number;
  status: 'pending' | 'held' | 'released' | 'refunded';
  releaseDate?: Date;
}

@Table({ tableName: 'tasks' })
export class Task extends Model<Task> {
  @PrimaryKey
  @Column({ type: DataType.UUID, defaultValue: () => uuidv4() })
  id!: string;

  @ForeignKey(() => User)
  @Index
  @Column({ type: DataType.UUID, allowNull: false })
  clientId!: string;

  @BelongsTo(() => User, 'clientId')
  client!: User;

  @Column({ type: DataType.STRING, allowNull: false })
  service!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  title!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  description!: string;

  @Column({ type: DataType.JSONB, allowNull: false })
  location!: Location;

  @Column({ type: DataType.FLOAT, allowNull: true, validate: { min: 0 } })
  budgetMin?: number;

  @Column({ type: DataType.FLOAT, allowNull: true, validate: { min: 0 } })
  budgetMax?: number;

  @Index
  @Column({ type: DataType.ENUM('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'), defaultValue: 'OPEN' })
  status!: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

  @ForeignKey(() => User)
  @Index
  @Column({ type: DataType.UUID, allowNull: true })
  assignedContractorId?: string;

  @BelongsTo(() => User, 'assignedContractorId')
  assignedContractor?: User;

  @Column({ type: DataType.JSONB, allowNull: true })
  escrow?: Escrow;

  @Column({ type: DataType.DATE, allowNull: true })
  completedAt?: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  cancelledAt?: Date;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}

export default Task;
