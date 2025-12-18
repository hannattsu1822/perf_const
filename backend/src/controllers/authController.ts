import { Request, Response } from 'express';
import { User } from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AuthRequest } from '../middlewares/auth';

export const login = async (req: Request, res: Response) => {
  try {
    const { matricula, senha } = req.body;

    if (!matricula || !senha) {
      return res.status(400).json({ error: 'Matrícula e senha são obrigatórios' });
    }

    const user = await User.findOne({ where: { matricula } });

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    if (user.ativo === 0) {
      return res.status(403).json({ error: 'Usuário inativo' });
    }

    const senhaValida = await user.compararSenha(senha);

    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Atualizar último login
    user.ultimo_login = new Date();
    await user.save();

    const payload = {
      id: user.id,
      matricula: user.matricula,
      nivel_acesso: user.nivel_acesso,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        matricula: user.matricula,
        nome: user.nome,
        cargo: user.cargo,
        nivel_acesso: user.nivel_acesso,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token não fornecido' });
    }

    const decoded = verifyRefreshToken(refreshToken);

    const user = await User.findByPk(decoded.id);

    if (!user || user.ativo === 0) {
      return res.status(401).json({ error: 'Usuário não encontrado ou inativo' });
    }

    const payload = {
      id: user.id,
      matricula: user.matricula,
      nivel_acesso: user.nivel_acesso,
    };

    const newAccessToken = generateAccessToken(payload);

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    res.status(401).json({ error: 'Refresh token inválido ou expirado' });
  }
};

export const me = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findByPk(req.user!.id, {
      attributes: { exclude: ['senha'] },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  // Aqui você pode implementar blacklist de tokens se quiser
  // Por enquanto, apenas confirma logout (cliente deleta o token)
  res.json({ message: 'Logout realizado com sucesso' });
};
