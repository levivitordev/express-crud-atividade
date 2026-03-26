import { Router } from "express";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const messages = await req.context.models.Message.findAll({
      include: [req.context.models.User],
    });

    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar mensagens." });
  }
});

router.get("/:messageId", async (req, res) => {
  try {
    const message = await req.context.models.Message.findByPk(
      req.params.messageId,
      {
        include: [req.context.models.User],
      },
    );

    if (!message) {
      return res.status(404).json({ error: "Mensagem não encontrada." });
    }

    return res.status(200).json(message);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar mensagem." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { text, userId } = req.body;

    if (!text) {
      return res.status(400).json({ error: "O campo text é obrigatório." });
    }

    let ownerId = req.context.me?.id;

    if (userId) {
      const user = await req.context.models.User.findByPk(userId);

      if (!user) {
        return res.status(404).json({ error: "Usuário informado não existe." });
      }

      ownerId = userId;
    }

    const message = await req.context.models.Message.create({
      text,
      userId: ownerId,
    });

    return res.status(201).json(message);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao criar mensagem." });
  }
});

router.put("/:messageId", async (req, res) => {
  try {
    const { text, userId } = req.body;

    const message = await req.context.models.Message.findByPk(
      req.params.messageId,
    );

    if (!message) {
      return res.status(404).json({ error: "Mensagem não encontrada." });
    }

    if (userId) {
      const user = await req.context.models.User.findByPk(userId);

      if (!user) {
        return res.status(404).json({ error: "Usuário informado não existe." });
      }
    }

    await message.update({
      text: text ?? message.text,
      userId: userId ?? message.userId,
    });

    return res.status(200).json(message);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao atualizar mensagem." });
  }
});

router.delete("/:messageId", async (req, res) => {
  try {
    const message = await req.context.models.Message.findByPk(
      req.params.messageId,
    );

    if (!message) {
      return res.status(404).json({ error: "Mensagem não encontrada." });
    }

    await message.destroy();

    return res.status(200).json({ message: "Mensagem removida com sucesso." });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao remover mensagem." });
  }
});

export default router;