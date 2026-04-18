import { session, Telegraf } from "telegraf";
import { IBotContext } from "./types/context";
import { IConfig } from "./config/config.interface";
import { Command } from "./commands/command.abstract";
import { ProductCategories } from "./types/product.categories";

export class Bot {
    bot: Telegraf<IBotContext>;
    private commands: Command[] = [];
    constructor(private config: IConfig) {
        const botToken = config.get("TOKEN");
        if (!botToken) {
            throw new Error("Вставте токен телеграм боту з @BotFather в .env");
        }
        this.bot = new Telegraf<IBotContext>(botToken);
        this.bot.use(session({
            defaultSession: () => ({
                phone: null,
                productCounter: 0,
                currentCategory: ProductCategories.NONE,
                isAdmin: false,
                addProductStep: null,
                product: null,
            })
        }));
    }
    pushCommand(cmd: Command) {
        this.commands.push(cmd);
    }
    getBot(): Telegraf<IBotContext> {
        return this.bot;
    }
    start() {
        for(const cmd of this.commands) {
            cmd.handle();
        }
        console.log("Всі команди підключені!");
        this.bot.launch();
        console.log("Бот запустився!");
    }
}