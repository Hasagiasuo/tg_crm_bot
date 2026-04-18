import { Markup, Telegraf } from "telegraf";
import { Command } from "./command.abstract";
import { IBotContext } from "../types/context";
import { AddProductStep } from "../types/session";
import { ProductCategories } from "../types/product.categories";
import { ProductService } from "../storage/services/product.service";

export class ProductsAddCommand extends Command {
    constructor(public bot: Telegraf<IBotContext>, private productService: ProductService) {
        super(bot);
    }

    handle(): void {
        this.bot.action("add_product", async (ctx) => {
            if (!ctx.session.isAdmin) {
                return ctx.reply(
                    "У вас немає доступу ❌",
                    Markup.inlineKeyboard([
                        [Markup.button.callback("Повернутися на головне меню", "main_menu")]
                    ])
                );
            }
            ctx.session.addProductStep = AddProductStep.NAME;
            ctx.session.product = {} as any;
            return ctx.reply("Напишіть назву товару ✍️");
        });

        this.bot.on("text", async (ctx) => {
            const state = ctx.session.addProductStep;

            switch (state) {

                case AddProductStep.NAME:
                    ctx.session.product!.name = ctx.message.text;
                    ctx.session.addProductStep = AddProductStep.DESC;
                    return ctx.reply("Введіть опис товару 📝");

                case AddProductStep.DESC:
                    ctx.session.product!.description = ctx.message.text;
                    ctx.session.addProductStep = AddProductStep.COUNT;
                    return ctx.reply("Введіть кількість товару 🔄");

                case AddProductStep.COUNT:
                    ctx.session.product!.count = Number(ctx.message.text);

                    if (isNaN(ctx.session.product!.count)) {
                        return ctx.reply("Введіть число ❗");
                    }

                    ctx.session.addProductStep = AddProductStep.CATEGORY;

                    const buttons = Object.entries(ProductCategories).map(([key, value]) =>
                        Markup.button.callback(value, `category_${key}`)
                    );

                    return ctx.reply(
                        "Оберіть категорію товару",
                        Markup.inlineKeyboard(buttons, { columns: 2 })
                    );

                case AddProductStep.PRICE:
                    ctx.session.product!.price = Number(ctx.message.text);

                    if (isNaN(ctx.session.product!.price)) {
                        return ctx.reply("Введіть коректну ціну ❗");
                    }

                    ctx.session.addProductStep = AddProductStep.PHOTO;
                    return ctx.reply("Вставте або сфотографуйте товар 📸");

                default:
                    return;
            }
        });

        this.bot.action(/category_(.+)/, async (ctx) => {
            if (ctx.session.addProductStep !== AddProductStep.CATEGORY) return;

            const key = ctx.match[1] as keyof typeof ProductCategories;

            ctx.session.product!.category = key;

            ctx.session.addProductStep = AddProductStep.PRICE;

            await ctx.answerCbQuery();
            return ctx.reply("А тепер введіть ціну товару 🏷️");
        });

        this.bot.on("photo", async (ctx) => {
            if (ctx.session.addProductStep !== AddProductStep.PHOTO) return;

            const photo = ctx.message.photo.pop();
            ctx.session.product!.photo = photo?.file_id;

            const prod = await this.productService.pushProduct({
                name: ctx.session.product!.name!,
                description: ctx.session.product!.description!,
                count: ctx.session.product!.count!,
                price: ctx.session.product!.price!,
                photo: ctx.session.product!.photo!,
                category: ctx.session.product!.category!,
            });
            if (!prod) {
                await ctx.reply(
                    "Помилка додавання товару ‼️",
                    Markup.inlineKeyboard([
                        [Markup.button.callback("🔙 До головного меню", "main_menu")]
                    ])
                );
            } else {
                await ctx.reply(
                    "Товар додано ✅",
                    Markup.inlineKeyboard([
                        [Markup.button.callback("🔙 До головного меню", "main_menu")]
                    ])
                );
            }
            ctx.session.product = null;
            ctx.session.addProductStep = null;
        });
    }
}