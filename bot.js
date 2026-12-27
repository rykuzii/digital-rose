
const express = require("express");
const { Bot, InlineKeyboard, webhookCallback } = require("grammy");

const bot = new Bot(process.env.BOT_TOKEN);

const OWNER_ID = process.env.OWNER_ID;
const ARINA_ID = process.env.ARINA_ID;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

const DOCUMENT_URL = "https://rykuzii.github.io/digital-rose/";

const app = express();
app.use(express.json());

bot.command("start", async (ctx) => {
  console.log("START_CHAT_ID:", ctx.chat.id);

  await ctx.reply(
    "Добро пожаловать в Office Assistant.\n\nСервис готов к работе. Используйте доступные команды."
  );
});

bot.command("send", async (ctx) => {
  if (String(ctx.from.id) !== OWNER_ID) {
    return ctx.reply("Недостаточно прав для выполнения операции.");
  }

  if (!ARINA_ID) {
    return ctx.reply("Не указан идентификатор получателя.");
  }

  const keyboard = new InlineKeyboard().webApp(
    "ОТКРЫТЬ ДОКУМЕНТ",
    DOCUMENT_URL
  );

  try {
    await bot.api.sendMessage(
      ARINA_ID,
      "Для вас подготовлен новый документ. Откройте его для просмотра.",
      { reply_markup: keyboard }
    );

    await ctx.reply("Операция выполнена успешно.");
  } catch (error) {
    console.error(error);
    await ctx.reply("Не удалось выполнить операцию. Проверьте настройки.");
  }
});

app.get("/", (req, res) => {
  res.send("Office Assistant is running.");
});

app.post(
  `/webhook/${WEBHOOK_SECRET}`,
  webhookCallback(bot, "express")
);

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
