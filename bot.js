
const express = require("express");
const { Bot, InlineKeyboard, webhookCallback } = require("grammy");

const bot = new Bot(process.env.BOT_TOKEN);

const OWNER_ID = process.env.OWNER_ID;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

const DOCUMENT_URL = "https://rykuzii.github.io/digital-rose/";

const app = express();
app.use(express.json());

// Временное хранилище ID получателя
let arinaChatId = process.env.ARINA_ID || null;

// Проверка работы сервиса
app.get("/", (req, res) => {
  res.send("Office Assistant is running.");
});

// Приветствие и регистрация чата Арины
bot.command("start", async (ctx) => {
  const userId = String(ctx.from.id);

  if (userId === OWNER_ID) {
    return ctx.reply(
      "Добро пожаловать в Office Assistant.\n\nСервис готов к работе."
    );
  }

  arinaChatId = String(ctx.chat.id);

  console.log("Recipient registered:", arinaChatId);

  await ctx.reply(
    "Добро пожаловать в Office Assistant.\n\nСервис готов к работе. Используйте доступные команды."
  );
});

// Получение собственного ID
bot.command("id", async (ctx) => {
  await ctx.reply(
    `Идентификатор пользователя: ${ctx.from.id}`
  );
});

// Отправка сообщения Арине
bot.command("send", async (ctx) => {
  if (String(ctx.from.id) !== OWNER_ID) {
    return ctx.reply(
      "Недостаточно прав для выполнения операции."
    );
  }

  if (!arinaChatId) {
    return ctx.reply(
      "Получатель ещё не зарегистрирован."
    );
  }

  const keyboard = new InlineKeyboard().webApp(
    "ОТКРЫТЬ ДОКУМЕНТ",
    DOCUMENT_URL
  );

  try {
    await bot.api.sendMessage(
      arinaChatId,
      "Для вас подготовлен новый документ. Откройте его для просмотра.",
      { reply_markup: keyboard }
    );

    await ctx.reply("Операция выполнена успешно.");
  } catch (error) {
    console.error(error);
    await ctx.reply(
      "Не удалось выполнить операцию. Проверьте настройки."
    );
  }
});

// Webhook Telegram
app.post(
  `/webhook/${WEBHOOK_SECRET}`,
  webhookCallback(bot, "express")
);

// Запуск сервера и регистрация webhook
const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", async () => {
  try {
    const webhookUrl =
      `${process.env.RENDER_EXTERNAL_URL}/webhook/${WEBHOOK_SECRET}`;

    await bot.api.setWebhook(webhookUrl);

    console.log("Office Assistant webhook is active.");
  } catch (error) {
    console.error("Webhook setup failed:", error);
  }
});
