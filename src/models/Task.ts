import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
  HasMany,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { User } from './User';
import { Bid } from './Bid';
import { Message } from './Message';

export type TaskStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

@Table({ tableName: 'tasks' })
export class Task extends Model<Task> {
  @PrimaryKey
  @Default(uuidv4)
  @Column(DataType.UUID)
  id!: string;

  /* ---------------- Owner ---------------- */
  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  clientId!: string;

  @BelongsTo(() => User, 'clientId')
  client!: User;

  /* ---------------- Assignment ---------------- */
  @ForeignKey(() => User)
  @Column(DataType.UUID)
  assignedContractorId?: string;

  @BelongsTo(() => User, 'assignedContractorId')
  assignedContractor?: User;

  /* ---------------- Core Fields ---------------- */
  @Column({ type: DataType.STRING, allowNull: false })
  title!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  description!: string;

  @Column(DataType.STRING)
  service!: string;

  @Column(DataType.JSONB)
  location!: {
    lat: number;
    lng: number;
    address: string;
  };

  @Column(DataType.INTEGER)
  budgetMin!: number;

  @Column(DataType.INTEGER)
  budgetMax!: number;

  @Column({
    type: DataType.ENUM(
      'OPEN',
      'ASSIGNED',
      'IN_PROGRESS',
      'COMPLETED',
      'CANCELLED'
    ),
    defaultValue: 'OPEN',
  })
  status!: TaskStatus;

  /* ---------------- Relations ---------------- */
  @HasMany(() => Bid)
  bids!: Bid[];

  @HasMany(() => Message)
  messages!: Message[];

  /* ---------------- Meta ---------------- */
  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}

export default Task;
