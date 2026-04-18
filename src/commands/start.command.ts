import { Context, Markup, Telegraf } from "telegraf";
import { Command } from "./command.abstract";
import { IBotContext } from "../types/context";

export class StartCommand extends Command {
    constructor(public bot: Telegraf<IBotContext>) {
        super(bot);
    }
    private askPhoneNumber(ctx: Context) {
        ctx.reply(
            "Для входу поширьте Ваш номер телефону",
            Markup.keyboard([
                [Markup.button.contactRequest("Поділитися номером 📱")],
            ]).resize().oneTime()
        )
    }
    private sendFirstMessage(ctx: Context) {
        ctx.reply(
            "Вітаємо в нашому магазині кращого одягу в Україні! Оберіть відповідну послугу з меню",
            Markup.inlineKeyboard([
                [Markup.button.callback("📦 Товари", "products_menu")],
                [Markup.button.callback("👨‍💻 Акаунт", "account_menu")],
                [Markup.button.callback("❌ Вийти", "exit")],
            ])
        );
    }
    private sendMainMenu(message: string, ctx: Context) {
        ctx.reply(
            message,
            Markup.inlineKeyboard([
                [Markup.button.callback("📦 Товари", "products_menu")],
                [Markup.button.callback("👨‍💻 Акаунт", "account_menu")],
                [Markup.button.callback("❌ Вийти", "exit")],
            ])
        );
    }
    handle(): void {
        this.bot.command("start", (ctx) => {
            if (!this.isAuth(ctx)) {
                this.askPhoneNumber(ctx);        
            } else {
                this.sendFirstMessage(ctx);
            }
        });

        this.bot.on("contact", (ctx) => {
            ctx.session.phone = ctx.message.contact.phone_number;
            ctx.reply("Вітаємо в нашому магазині! 🤗", Markup.removeKeyboard());
            this.updateIsAdmin(ctx);
            this.sendFirstMessage(ctx); 
        });

        this.bot.action("main_menu", (ctx) => {
            if (!this.isAuth(ctx)) {
                ctx.reply("Спочатку увійдіть до системи", Markup.removeKeyboard());
                return;
            } 
            this.sendMainMenu("Головне меню", ctx);
        });
    }
}