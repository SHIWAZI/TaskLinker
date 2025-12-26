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
  Index,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { User } from './User';
import { Task } from './Task';

@Table({
  tableName: 'messages',
  indexes: [
    { fields: ['taskId'] },
    { fields: ['senderId'] },
  ],
})
export class Message extends Model<Message> {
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
  senderId!: string;

  @BelongsTo(() => User, 'senderId')
  sender!: User;

  /* ---------------- Message ---------------- */
  @Column({ type: DataType.TEXT, allowNull: false })
  content!: string;

  @Column({
    type: DataType.ENUM('text', 'image', 'file'),
    defaultValue: 'text',
  })
  type!: 'text' | 'image' | 'file';

  /* ---------------- Meta ---------------- */
  @CreatedAt
  createdAt!: Date;
}

export default Message;
