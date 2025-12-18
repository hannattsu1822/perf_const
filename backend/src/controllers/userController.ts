import { Request, Response } from 'express';
import { User } from '../models/User';

export const register = async (req: Request, res: Response) => {
  try {
    const { matricula, senha, nome, cargo, nivel_acesso } = req.body;

    // Validações
    if (!matricula || !senha || !nome) {
      return res.status(400).json({ 
        error: 'Matrícula, senha e nome são obrigatórios' 
      });
    }

    // Verificar se matrícula já existe
    const usuarioExiste = await User.findOne({ where: { matricula } });

    if (usuarioExiste) {
      return res.status(400).json({ 
        error: 'Matrícula já cadastrada' 
      });
    }

    // Criar usuário (senha será hasheada automaticamente pelo hook)
    const novoUsuario = await User.create({
      matricula,
      senha,
      nome,
      cargo: cargo || null,
      nivel_acesso: nivel_acesso || 'user',
      ativo: 1,
    });

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      user: {
        id: novoUsuario.id,
        matricula: novoUsuario.matricula,
        nome: novoUsuario.nome,
        cargo: novoUsuario.cargo,
        nivel_acesso: novoUsuario.nivel_acesso,
      },
    });
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};
