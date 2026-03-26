import { Router } from "express";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const users = await req.context.models.User.findAll({
      include: [req.context.models.Message],
    });

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar usuários." });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const user = await req.context.models.User.findByPk(req.params.userId, {
      include: [req.context.models.Message],
    });

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar usuário." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { username, email } = req.body;

    if (!username || !email) {
      return res
        .status(400)
        .json({ error: "username e email são obrigatórios." });
    }

    const existingUser = await req.context.models.User.findOne({
      where: {
        username,
      },
    });

    if (existingUser) {
      return res.status(400).json({ error: "Username já cadastrado." });
    }

    const existingEmail = await req.context.models.User.findOne({
      where: {
        email,
      },
    });

    if (existingEmail) {
      return res.status(400).json({ error: "Email já cadastrado." });
    }

    const user = await req.context.models.User.create({
      username,
      email,
    });

    return res.status(201).json(user);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao criar usuário." });
  }
});

router.put("/:userId", async (req, res) => {
  try {
    const { username, email } = req.body;

    const user = await req.context.models.User.findByPk(req.params.userId);

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    if (username) {
      const existingUsername = await req.context.models.User.findOne({
        where: { username },
      });

      if (existingUsername && existingUsername.id !== user.id) {
        return res.status(400).json({ error: "Username já está em uso." });
      }
    }

    if (email) {
      const existingEmail = await req.context.models.User.findOne({
        where: { email },
      });

      if (existingEmail && existingEmail.id !== user.id) {
        return res.status(400).json({ error: "Email já está em uso." });
      }
    }

    await user.update({
      username: username ?? user.username,
      email: email ?? user.email,
    });

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao atualizar usuário." });
  }
});

router.delete("/:userId", async (req, res) => {
  try {
    const user = await req.context.models.User.findByPk(req.params.userId);

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    await user.destroy();

    return res.status(200).json({ message: "Usuário removido com sucesso." });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao remover usuário." });
  }
});

export default router;