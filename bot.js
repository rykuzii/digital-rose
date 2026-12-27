
const { Bot, InlineKeyboard } = require("grammy");

const bot = new Bot(process.env.BOT_TOKEN);

const OWNER_ID = process.env.OWNER_ID;
const ARINA_ID = process.env.ARINA_ID;

const DOCUMENT_URL = "https://rykuzii.github.io/digital-rose/";

bot.command("start", async (ctx) => {
  await ctx.reply(
    "Добро пожаловать в Office Assistant.\n\nСервис готов к работе. Используйте доступные команды."
  );
});

bot.command("id", async (ctx) => {
  await ctx.reply(
    `Идентификатор пользователя: ${ctx.from.id}`
  );
});

bot.command("send", async (ctx) => {
  if (String(ctx.from.id) !== OWNER_ID) {
    return ctx.reply(
      "Недостаточно прав для выполнения операции."
    );
  }

  if (!ARINA_ID) {
    return ctx.reply(
      "Не указан идентификатор получателя."
    );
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
    await ctx.reply(
      "Не удалось выполнить операцию. Проверьте настройки."
    );
  }
});

bot.start();

console.log("Office Assistant is running.");
