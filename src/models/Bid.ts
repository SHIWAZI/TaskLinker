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
  Index,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { User } from './User';
import { Task } from './Task';

@Table({
  tableName: 'bids',
  indexes: [
    {
      unique: true,
      fields: ['taskId', 'contractorId'], // 🚫 duplicate bids
    },
  ],
})
export class Bid extends Model<Bid> {
  @PrimaryKey
  @Default(uuidv4)
  @Column(DataType.UUID)
  id!: string;

  /* ---------------- Relations ---------------- */
  @ForeignKey(() => Task)
  @Index
  @Column(DataType.UUID)
  taskId!: string;

  @BelongsTo(() => Task)
  task!: Task;

  @ForeignKey(() => User)
  @Index
  @Column(DataType.UUID)
  contractorId!: string;

  @BelongsTo(() => User, 'contractorId')
  contractor!: User;

  /* ---------------- Bid Details ---------------- */
  @Column({ type: DataType.INTEGER, allowNull: false })
  amount!: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  days!: number;

  @Column(DataType.TEXT)
  proposal?: string;

  /* ---------------- Meta ---------------- */
  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}

export default Bid;
