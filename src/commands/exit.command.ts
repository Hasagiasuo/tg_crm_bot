import { Markup, Telegraf } from "telegraf";
import { Command } from "./command.abstract";
import { IBotContext } from "../types/context";

export class ExitCommand extends Command {
    constructor(public bot: Telegraf<IBotContext>) {
        super(bot);
    }
    handle(): void {
        this.bot.action("exit", (ctx) => {
            if (!this.isAuth(ctx)) {
                ctx.reply("Спочатку увійдіть до системи", Markup.removeKeyboard());
                return;
            } 
            ctx.editMessageText("До зустрічі!"); 
            ctx.session.phone = null;
        });
    }
}