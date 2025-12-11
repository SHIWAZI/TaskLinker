import {
  Table, Column, Model, DataType, PrimaryKey, Default, Unique, CreatedAt, UpdatedAt, Index
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';

@Table({ tableName: 'users' })
export class User extends Model<User> {
  @PrimaryKey
  @Default(() => uuidv4())
  @Column({ type: DataType.UUID })
  id!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name!: string;

  @Unique
  @Column({ type: DataType.STRING, allowNull: false, validate: { isEmail: true } })
  email!: string;

  @Column({ type: DataType.STRING, allowNull: true, validate: { is: /^\+?[1-9]\d{1,14}$/ } })
  phone?: string;

  @Column({ type: DataType.STRING, allowNull: false, validate: { len: [60, 60] } })
  passwordHash!: string;

  @Index
  @Column({ type: DataType.ENUM('client', 'contractor', 'admin'), defaultValue: 'client', allowNull: false })
  role!: 'client' | 'contractor' | 'admin';

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  verified!: boolean;

  @Column({ type: DataType.FLOAT, defaultValue: 0, validate: { min: 0, max: 5 } })
  rating!: number;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}

export default User;
