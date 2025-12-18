import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';

export class User extends Model {
  public id!: number;
  public matricula!: string;
  public senha!: string;
  public nome!: string;
  public cargo?: string;
  public data_criacao!: Date;
  public ativo!: number;
  public nivel_acesso!: string;
  public ultimo_login?: Date;

  // Método para comparar senha
  public async compararSenha(senha: string): Promise<boolean> {
    return await bcrypt.compare(senha, this.senha);
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    matricula: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    senha: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    cargo: {
      type: DataTypes.STRING(100),
    },
    data_criacao: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    ativo: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
    },
    nivel_acesso: {
      type: DataTypes.STRING(20),
      defaultValue: 'user',
    },
    ultimo_login: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: false,
    hooks: {
      beforeCreate: async (user: User) => {
        if (user.senha) {
          const salt = await bcrypt.genSalt(10);
          user.senha = await bcrypt.hash(user.senha, salt);
        }
      },
      beforeUpdate: async (user: User) => {
        if (user.changed('senha')) {
          const salt = await bcrypt.genSalt(10);
          user.senha = await bcrypt.hash(user.senha, salt);
        }
      },
    },
  }
);
